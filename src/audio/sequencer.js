// Secuenciador con scheduler "lookahead". Sin Vue: lee el estado actual en cada tick
// (vibe, capas, variantes, melodía, instrumento) a través de la fuente que registra main.js.
import { getCtx, mtof } from './engine.js';
import { kick, snare, clap, timbal, guiro, shaker, pluck, strum, bass, playNote } from './instruments.js';
import { VIBES, VARIANTS, DEMBOW, BASS_DEF, LOOP } from '../music/constants.js';

// Cola de eventos para la parte visual (se consume en useVisuals, al momento de sonar).
export const visQueue = [];
// Último golpe de cada capa (id) o nota (índice): lo usa el brillo de la UI.
export const lastHit = {};

let absStep = 0, nextTime = 0, timer = null, source = null;
const skip = new Set();
const hit = (t, k) => visQueue.push({ t, k });

export function setSchedulerSource(fn) { source = fn; }
export function stepDuration(vibeKey) { return 60 / VIBES[vibeKey].bpm / 4; }

function schedule(s, t) {
  const { vibeKey, layers, variants, melody, inst, minNote = 0 } = source();
  const vr = id => VARIANTS[id][variants[id] || 0] || VARIANTS[id][0];
  const v = VIBES[vibeKey], rate = v.melRate || 1, pos = s % 16, sd = stepDuration(vibeKey);
  const bar = Math.floor(s / (16 * rate)) % 4;
  // q: posición en un compás "normal" de 16 (en cumbia avanza cada 2 pasos); -1 si no cae en la grilla.
  const q = s % rate ? -1 : (s / rate) % 16, qd = sd * rate;
  const d = v.drums || DEMBOW, snd = d.snd || 'snare';
  const hitSnare = (vol) => { if (snd === 'timbal') timbal(t, 1.1, 0.4 * vol); else snare(t); };
  if (layers.ritmo) {
    const r = vr('ritmo');
    if (r.drums) {
      if (r.drums.kick.includes(q)) { kick(t); hit(t, 'ritmo'); }
      if (r.drums.snare.includes(q)) { hitSnare(1); hit(t, 'ritmo'); }
    } else {
      if (!r.noKick && d.kick.includes(pos)) { kick(t); hit(t, 'ritmo'); }
      if (d.snare.includes(pos)) { hitSnare(1); hit(t, 'ritmo'); }
      if (r.roll && bar === 3 && q >= 12) { hitSnare(0.7); hit(t, 'ritmo'); }
    }
  }
  if (layers.palmas && vr('palmas').steps.includes(q)) { clap(t); hit(t, 'palmas'); }
  if (layers.maracas) {
    const m = vr('maracas');
    if (m.steps) { if (m.steps.includes(q)) { (v.perc === 'guiro' ? guiro : shaker)(t, q % 4 === 0); hit(t, 'maracas'); } }
    else if (v.perc === 'guiro') {
      if (v.guiro.long.includes(pos)) { guiro(t, true); hit(t, 'maracas'); }
      else if (v.guiro.short.includes(pos)) { guiro(t, false); hit(t, 'maracas'); }
    } else { shaker(t, pos % 4 === 2); if (pos % 2 === 0) hit(t, 'maracas'); }
  }
  if (layers.guitarra) {
    const g = vr('guitarra'), ch = v.chords[bar];
    if (g.arp) { if (q >= 0 && q % 2 === 0) { pluck(t, mtof(ch[(q / 2) % ch.length] + 12), qd * 2.5, 0.12); hit(t, 'guitarra'); } }
    else if (g.steps) { if (g.steps.includes(q)) { strum(t, ch, qd * g.len, true); hit(t, 'guitarra'); } }
    else if (v.gtr.includes(pos)) { strum(t, ch, sd * v.gtrLen, v.gtr.indexOf(pos) % 2 === 0); hit(t, 'guitarra'); }
  }
  if (layers.bajo) {
    const b = vr('bajo');
    if (b.pat) b.pat.forEach(([st, iv]) => { if (st === q) { bass(t, v.bass[bar] + iv, qd * b.len); hit(t, 'bajo'); } });
    else (v.bassPat || BASS_DEF).forEach(([st, iv]) => { if (st === pos) { bass(t, v.bass[bar] + iv, sd * 2.5); hit(t, 'bajo'); } });
  }
  // La melodía avanza 1 casillero cada `melRate` pasos (en cumbia la grilla de ritmo va al doble).
  if (s % rate === 0) melody[(s / rate) % LOOP].forEach(n => {
    const k = s + ':' + n;
    if (skip.has(k)) { skip.delete(k); return; }
    if (n < minNote) return;
    playNote(n, t, inst); hit(t, n);
  });
  visQueue.push({ t, step: s });
}

function tick() {
  const ctx = getCtx();
  while (nextTime < ctx.currentTime + 0.12) { schedule(absStep, nextTime); absStep++; nextTime += stepDuration(source().vibeKey); }
}

// Arranca el reloj desde el paso 0 (el estado de "sonando" lo lleva el store de estudio).
export function startScheduler() {
  absStep = 0; skip.clear(); nextTime = getCtx().currentTime + 0.08;
  tick(); timer = setInterval(tick, 25);
}
export function stopScheduler() {
  clearInterval(timer); visQueue.length = 0;
}
// Posición (en pasos, fraccionaria) del momento que se escucha con `latSec` de retraso de auriculares.
export function schedulerPos(latSec) {
  const ctx = getCtx();
  const pos = absStep - (nextTime - (ctx.currentTime - latSec)) / stepDuration(source().vibeKey);
  return { pos, absStep };
}
// Una nota grabada cae en un paso que ya se programó: no sonar de nuevo en ese paso.
export function addSkip(key) { skip.add(key); }
