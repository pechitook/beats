// Voz del micrófono: cadenas de efectos, entrada y salida. Sin Vue.
import { getCtx, master, impulse } from './engine.js';
import { sesionDeAudio } from './ios.js';

let micStream = null, micSrc = null, micIn = null, voiceOut = null, voiceAn = null;
const fxNodes = {};
const levelBuf = new Uint8Array(512);

function pitchShifter(ratio) {
  const ctx = getCtx();
  const T = 0.1, sr = ctx.sampleRate, n = Math.floor(T * sr), sweep = Math.abs(1 - ratio) * T;
  const inp = ctx.createGain(), out = ctx.createGain(), at = ctx.currentTime + 0.05;
  const buf = fn => { const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); for (let k = 0; k < n; k++) d[k] = fn(k / n); return b; };
  const delayAt = p => ratio > 1 ? sweep * (1 - p) : sweep * p;
  [0, 0.5].forEach(off => {
    const ph = p => (p + off) % 1;
    const d = ctx.createDelay(1); d.delayTime.value = 0;
    const g = ctx.createGain(); g.gain.value = 0;
    const ms = ctx.createBufferSource(); ms.buffer = buf(p => delayAt(ph(p))); ms.loop = true; ms.connect(d.delayTime);
    const fs = ctx.createBufferSource(); fs.buffer = buf(p => Math.sin(Math.PI * ph(p)) ** 2); fs.loop = true; fs.connect(g.gain);
    inp.connect(d); d.connect(g); g.connect(out); ms.start(at); fs.start(at);
  });
  return { in: inp, out };
}
function echo(i, o, time, fbAmt, wet) {
  const ctx = getCtx();
  const d = ctx.createDelay(2), fb = ctx.createGain(), w = ctx.createGain();
  d.delayTime.value = time; fb.gain.value = fbAmt; w.gain.value = wet;
  i.connect(d); d.connect(fb).connect(d); d.connect(w).connect(o);
}
function verb(i, o, sec, decay, wet) {
  const ctx = getCtx();
  const c = ctx.createConvolver(), w = ctx.createGain(); c.buffer = impulse(sec, decay); w.gain.value = wet;
  i.connect(c).connect(w).connect(o);
}
function buildVoice({ micGain, voiceVol, fx }) {
  const ctx = getCtx();
  micIn = ctx.createGain(); micIn.gain.value = micGain; voiceOut = ctx.createGain(); voiceOut.gain.value = voiceVol; voiceOut.connect(master);
  voiceAn = ctx.createAnalyser(); voiceAn.fftSize = 512; voiceOut.connect(voiceAn);
  const mk = build => { const i = ctx.createGain(), o = ctx.createGain(); i.gain.value = 0; micIn.connect(i); build(i, o); o.connect(voiceOut); return { in: i }; };
  fxNodes.normal = mk((i, o) => { i.connect(o); }); // voz limpia, sin efectos
  fxNodes.estrella = mk((i, o) => { i.connect(o); echo(i, o, 0.3, 0.35, 0.4); verb(i, o, 2.5, 2.5, 0.45); });
  fxNodes.cueva = mk((i, o) => { const dry = ctx.createGain(); dry.gain.value = 0.45; i.connect(dry).connect(o); echo(i, o, 0.45, 0.45, 0.5); verb(i, o, 4, 1.5, 0.8); });
  fxNodes.ardilla = mk((i, o) => { const p = pitchShifter(1.7); i.connect(p.in); p.out.connect(o); verb(p.out, o, 1, 4, 0.2); });
  fxNodes.monstruo = mk((i, o) => { const p = pitchShifter(0.62); i.connect(p.in); p.out.connect(o); verb(p.out, o, 1.5, 3, 0.3); });
  fxNodes.robot = mk((i, o) => {
    const g = ctx.createGain(); g.gain.value = 0;
    const osc = ctx.createOscillator(); osc.frequency.value = 45; osc.connect(g.gain); osc.start();
    i.connect(g); const boost = ctx.createGain(); boost.gain.value = 1.4; g.connect(boost).connect(o);
    echo(boost, o, 0.012, 0.5, 0.6);
  });
  setFxGains(fx);
}
// Solo las ganancias: el que está elegido suena, el resto queda en silencio.
export function setFxGains(k) {
  if (micIn) Object.entries(fxNodes).forEach(([id, n]) => n.in.gain.setTargetAtTime(id === k ? 1 : 0, getCtx().currentTime, 0.02));
}

export const isMicOn = () => !!micStream;
export const currentMicDevice = () => micStream.getAudioTracks()[0].getSettings().deviceId;
export function micRms() {
  voiceAn.getByteTimeDomainData(levelBuf); let sum = 0;
  for (let i = 0; i < levelBuf.length; i++) { const v = (levelBuf[i] - 128) / 128; sum += v * v; }
  return Math.sqrt(sum / levelBuf.length);
}
export function setMicGainLive(v) { if (micIn) micIn.gain.value = v; }
export function setVoiceOutGain(v) { if (voiceOut) voiceOut.gain.value = v; }

export function stopMic() {
  micStream.getTracks().forEach(t => t.stop()); micSrc.disconnect(); micStream = null; sesionDeAudio('playback');
}
// Pide el micrófono. Si el dispositivo elegido falla (no es permiso), reintenta con el predeterminado.
// Devuelve el deviceId que quedó en uso ('' = predeterminado).
async function openMic(dev) {
  const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
  if (dev) audio.deviceId = { exact: dev };
  try { return { stream: await navigator.mediaDevices.getUserMedia({ audio }), dev }; }
  catch (e) { if (dev && e.name !== 'NotAllowedError') return openMic(''); throw e; }
}
export async function startMic(dev, cfg) {
  const ctx = getCtx();
  if (micStream) stopMic();
  sesionDeAudio('play-and-record');
  let abierto;
  try { abierto = await openMic(dev); } catch (e) { sesionDeAudio('playback'); throw e; }
  const { stream, dev: used } = abierto;
  micStream = stream;
  if (!micIn) buildVoice(cfg);
  micSrc = ctx.createMediaStreamSource(micStream); micSrc.connect(micIn);
  return used;
}
