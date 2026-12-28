// Motor de audio base: AudioContext, buses y ganancia maestra. Sin Vue: nada de esto va a Pinia.

import { sesionDeAudio, mantenerDespierto } from './ios.js';

export let ctx, master, musicBus, melodyBus, reverbSend, recDest, noiseBuf;
export const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
export const canSink = typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype;
export const getCtx = () => ctx;

// Quién le da el volumen maestro y la salida al arrancar el audio (lo conecta main.js con los stores).
let getConfig = () => ({ masterVol: 0.9, outDev: '' });
export function setAudioConfigProvider(fn) { getConfig = fn; }

export function impulse(sec, decay) {
  const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}
export function applyOut(outDev) {
  if (ctx && canSink) ctx.setSinkId(outDev === 'default' ? '' : outDev).catch(() => {});
}
export function setMasterGain(v) {
  if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
}
export function initAudio() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
  sesionDeAudio();
  const cfg = getConfig();
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume(); mantenerDespierto(getCtx);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = cfg.masterVol;
  master.connect(comp); comp.connect(ctx.destination);
  recDest = ctx.createMediaStreamDestination(); comp.connect(recDest);
  musicBus = ctx.createGain(); musicBus.gain.value = 0.75; musicBus.connect(master);
  melodyBus = ctx.createGain(); melodyBus.gain.value = 0.9; melodyBus.connect(master);
  const rv = ctx.createConvolver(); rv.buffer = impulse(1.8, 3);
  reverbSend = ctx.createGain(); reverbSend.gain.value = 0.25; reverbSend.connect(rv); rv.connect(master);
  applyOut(cfg.outDev);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
}
