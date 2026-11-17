// Voz: micrófono on/off, efectos, dispositivos de entrada y salida, sensibilidad y volumen de la voz.
import { defineStore } from 'pinia';
import { store } from '../lib/storage.js';
import { initAudio, canSink, applyOut } from '../audio/engine.js';
import { startMic as audioStartMic, stopMic, isMicOn, currentMicDevice, setMicGainLive, setVoiceOutGain, setFxGains } from '../audio/voice.js';

const isBuiltIn = d => /macbook|built-in|integrad|interno/i.test(d.label);
// Lo que muestra un <select>: lista de {value, text}. Si está vacía, una sola opción con el texto de aviso.
const options = (list, fallback, itemText) => list.length ? list.map(itemText) : [{ value: '', text: fallback }];

export const useVoiceStore = defineStore('voice', {
  state: () => ({
    fxKey: store.get('fx', 'estrella'),
    micOn: false,
    micDev: store.get('micDev', ''),
    outDev: store.get('outDev', ''),
    micGain: store.get('micGain', 1),
    voiceVol: store.get('voiceVol', 0.8),
    micList: [],
    outList: [],
    outSupported: canSink,
  }),
  actions: {
    init() {
      if (navigator.mediaDevices) navigator.mediaDevices.addEventListener?.('devicechange', () => this.listDevices());
      this.listDevices();
    },
    async listDevices() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
      const devs = await navigator.mediaDevices.enumerateDevices();
      const ins = devs.filter(d => d.kind === 'audioinput'), outs = devs.filter(d => d.kind === 'audiooutput');
      const labeled = ins.some(d => d.label);
      if (labeled && (!this.micDev || !ins.some(d => d.deviceId === this.micDev))) {
        const b = ins.find(isBuiltIn); if (b) { this.micDev = b.deviceId; store.set('micDev', this.micDev); }
      }
      this.micList = options(labeled ? ins : [], 'prendé el mic para ver la lista',
        (d, i) => ({ value: d.deviceId, text: d.label || `prendé el mic para ver la lista ${i + 1}` }));
      this.outList = options(outs.filter(d => d.label), 'la del sistema',
        (d, i) => ({ value: d.deviceId, text: d.label || `la del sistema ${i + 1}` }));
    },
    // Prende el micrófono. Si cae al predeterminado, el dispositivo guardado queda sin cambiar en disco.
    async startMic() {
      try {
        this.micDev = await audioStartMic(this.micDev, { micGain: this.micGain, voiceVol: this.voiceVol, fx: this.fxKey });
      } finally {
        this.micOn = isMicOn();
      }
    },
    async toggleMic() {
      initAudio();
      if (isMicOn()) { stopMic(); this.micOn = false; return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { alert('Este navegador no deja usar el micrófono acá. Abrí la página en http://localhost'); return; }
      try {
        await this.startMic();
        // Ya con permiso: si eligió un mic de auriculares por defecto, pasar al de la compu.
        await this.listDevices();
        const cur = currentMicDevice();
        if (this.micDev && cur !== this.micDev) await this.startMic();
      } catch (e) { alert('No pude prender el micrófono. Revisá el permiso del navegador.'); this.micOn = isMicOn(); }
    },
    async setMicDev(v) {
      this.micDev = v; store.set('micDev', v);
      if (isMicOn()) { try { await this.startMic(); } catch (err) { alert('No pude usar ese micrófono.'); this.micOn = isMicOn(); } }
    },
    setOutDev(v) { this.outDev = v; store.set('outDev', v); applyOut(v); },
    setMicGain(v) { this.micGain = v; store.set('micGain', v); setMicGainLive(v); },
    setVoiceVol(v) { store.set('voiceVol', v); this.voiceVol = v; setVoiceOutGain(v); },
    setFx(k) { this.fxKey = k; store.set('fx', k); setFxGains(k); },
  },
});
