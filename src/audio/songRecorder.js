// Grabación de la canción (MediaRecorder) y conversión a MP3 con lamejs. Sin Vue.
import { getCtx, recDest } from './engine.js';

let rec = null, chunks = [], songStart = 0;

export const isSongRecording = () => !!rec && rec.state === 'recording';
export function songElapsedSec() { return Math.floor((performance.now() - songStart) / 1000); }

export function startSongRecording(onDone) {
  chunks = []; rec = new MediaRecorder(recDest.stream);
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  rec.onstop = () => onDone(new Blob(chunks, { type: rec.mimeType }));
  rec.start(); songStart = performance.now();
}
export function stopSongRecording() { rec.stop(); }

// WhatsApp y Telegram no reproducen bien .webm: convertimos a MP3 en el navegador (lamejs, se carga solo la primera vez).
let lamePromise = null;
export function loadLame() {
  if (window.lamejs) return Promise.resolve();
  return lamePromise || (lamePromise = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js';
    sc.onload = res; sc.onerror = () => { lamePromise = null; rej(new Error('no cargó lamejs')); };
    document.head.append(sc);
  }));
}
export async function toMp3(blob) {
  await loadLame();
  const buf = await getCtx().decodeAudioData(await blob.arrayBuffer());
  const ch = Math.min(2, buf.numberOfChannels), enc = new lamejs.Mp3Encoder(ch, buf.sampleRate, 192);
  const toI16 = f => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) { const v = Math.max(-1, Math.min(1, f[i])); o[i] = v < 0 ? v * 0x8000 : v * 0x7fff; } return o; };
  const L = toI16(buf.getChannelData(0)), R = ch > 1 ? toI16(buf.getChannelData(1)) : null;
  const out = [], B = 1152;
  for (let i = 0; i < L.length; i += B) {
    const d = R ? enc.encodeBuffer(L.subarray(i, i + B), R.subarray(i, i + B)) : enc.encodeBuffer(L.subarray(i, i + B));
    if (d.length) out.push(new Uint8Array(d));
    if (i % (B * 300) === 0) await new Promise(r => setTimeout(r)); // no congelar la pantalla
  }
  const end = enc.flush(); if (end.length) out.push(new Uint8Array(end));
  return new Blob(out, { type: 'audio/mpeg' });
}
