// Estado general del estudio: vibe, capas, variantes, sonido, volumen, retraso y play/stop.
import { defineStore } from 'pinia';
import { store } from '../lib/storage.js';
import { VARIANTS, INSTS } from '../music/constants.js';
import { initAudio, setMasterGain } from '../audio/engine.js';
import { startScheduler, stopScheduler } from '../audio/sequencer.js';
import { useMelodyStore } from './melody.js';

export const useStudioStore = defineStore('studio', {
  state: () => {
    const inst = store.get('inst', 'marimba');
    return {
      vibe: store.get('vibe', 'playa'),
      layers: store.get('layers', { ritmo: true, guitarra: true, bajo: true, palmas: false, maracas: false }),
      variants: store.get('variants', {}),
      inst: INSTS[inst] ? inst : 'marimba',
      masterVol: store.get('master', 0.9),
      latencyMs: store.get('latency', 0),
      playing: false,
    };
  },
  actions: {
    setVibe(k) { this.vibe = k; store.set('vibe', k); },
    toggleLayer(id) {
      this.layers[id] = !this.layers[id]; store.set('layers', this.layers);
      if (!this.playing) this.play();
    },
    // Cada variante tiene su botón: se puede saltar directo a cualquiera mientras graban.
    setVariant(id, j) {
      this.variants[id] = j; store.set('variants', this.variants);
      if (!this.layers[id]) { this.layers[id] = true; store.set('layers', this.layers); }
      if (!this.playing) this.play();
    },
    cycleVariant(id) { this.setVariant(id, ((this.variants[id] || 0) + 1) % VARIANTS[id].length); },
    setInst(k) { this.inst = k; store.set('inst', k); },
    setMaster(v) {
      this.masterVol = Math.round(Math.min(1.5, Math.max(0, v)) * 100) / 100;
      store.set('master', this.masterVol);
      setMasterGain(this.masterVol);
    },
    setLatency(v) { this.latencyMs = v; store.set('latency', v); },
    // Aplica una favorita: sonido, vibe, capas y variantes (la melodía la carga el store de melodía).
    loadPreset(f) {
      this.setInst(f.inst);
      this.vibe = f.vibe; store.set('vibe', this.vibe);
      this.layers = { ...f.layers }; store.set('layers', this.layers);
      this.variants = { ...f.variants }; store.set('variants', this.variants);
    },
    togglePlay() { this.playing ? this.stop() : this.play(); },
    play() {
      initAudio();
      if (this.playing) return;
      this.playing = true;
      startScheduler();
    },
    stop() {
      this.playing = false;
      stopScheduler();
      const melody = useMelodyStore();
      if (melody.recording) melody.toggleRec();
    },
  },
});
