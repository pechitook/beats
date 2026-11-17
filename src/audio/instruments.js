// Instrumentos sintetizados con Web Audio. Sin Vue. Los números son los originales, no tocar.
import { ctx, musicBus, melodyBus, reverbSend, noiseBuf, mtof } from './engine.js';
import { PAD_NOTES } from '../music/constants.js';

export function env(g, t, vol, dur, attack = 0.003) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
}
export function kick(t) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  env(g, t, 1, 0.35, 0.002); o.connect(g).connect(musicBus); o.start(t); o.stop(t + 0.4);
}
export function noise(t, dur, type, freq, q, vol) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  env(g, t, vol, dur, 0.001); s.connect(f).connect(g).connect(musicBus);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  return g;
}
export function snare(t) {
  noise(t, 0.13, 'bandpass', 2200, 0.8, 0.5);
  const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 190;
  env(g, t, 0.25, 0.08, 0.001); o.connect(g).connect(musicBus); o.start(t); o.stop(t + 0.1);
}
export function clap(t) { [0, 0.012, 0.024].forEach((d, i) => { const g = noise(t + d, i === 2 ? 0.18 : 0.02, 'bandpass', 1300, 1.2, 0.55); g.connect(reverbSend); }); }
export function timbal(t, k = 1, vol = 0.45) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(330 * k, t); o.frequency.exponentialRampToValueAtTime(240 * k, t + 0.12);
  env(g, t, vol, 0.2, 0.001); o.connect(g).connect(musicBus); g.connect(reverbSend); o.start(t); o.stop(t + 0.22);
  noise(t, 0.04, 'bandpass', 3000 * k, 1, vol * 0.55);
}
// Güiro: el raspado largo son varios golpecitos muy seguidos.
export function guiro(t, long) {
  if (long) [0, 0.025, 0.05, 0.075].forEach((d, i) => noise(t + d, 0.025, 'bandpass', 4200, 2.5, 0.04 + i * 0.012));
  else noise(t, 0.03, 'bandpass', 4600, 2.5, 0.07);
}
export function shaker(t, acc) { noise(t, 0.05, 'highpass', 7000, 0.7, acc ? 0.22 : 0.09); }
export function pluck(t, f, dur, vol, dest = musicBus) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 1.004;
  fl.type = 'lowpass'; fl.Q.value = 2; fl.frequency.setValueAtTime(3500, t); fl.frequency.exponentialRampToValueAtTime(500, t + dur);
  env(g, t, vol, dur, 0.004);
  o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(dest); g.connect(reverbSend);
  o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
export function strum(t, notes, dur, down) { (down ? notes : [...notes].reverse()).forEach((m, i) => pluck(t + i * 0.014, mtof(m), dur, down ? 0.1 : 0.07)); }
export function bass(t, m, dur) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = o2.frequency.value = mtof(m);
  fl.type = 'lowpass'; fl.frequency.value = 600;
  env(g, t, 0.55, dur, 0.005); o.connect(fl); o2.connect(fl); fl.connect(g).connect(musicBus);
  o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
export function osc(type, f, t, end, dest) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
  o.connect(dest); o.start(t); o.stop(end); return o;
}
export const SOUNDS = {
  marimba(f, t, g) {
    const g2 = ctx.createGain(); g2.connect(g);
    env(g, t, 0.35, 0.45, 0.002); env(g2, t, 0.12, 0.06, 0.001);
    osc('sine', f, t, t + 0.5, g); osc('sine', f * 4, t, t + 0.1, g2);
  },
  piano(f, t, g) {
    const fl = ctx.createBiquadFilter(), h = ctx.createGain(); fl.type = 'lowpass';
    fl.frequency.setValueAtTime(4000, t); fl.frequency.exponentialRampToValueAtTime(900, t + 1.2);
    fl.connect(g); h.gain.value = 0.3; h.connect(fl);
    env(g, t, 0.32, 1.3, 0.002);
    osc('triangle', f, t, t + 1.35, fl); osc('sine', f * 2, t, t + 1.35, h);
  },
  synth(f, t, g) {
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 4; fl.connect(g);
    fl.frequency.setValueAtTime(3000, t); fl.frequency.exponentialRampToValueAtTime(1200, t + 0.4);
    env(g, t, 0.09, 0.55, 0.01);
    [-8, 0, 8].forEach(c => osc('sawtooth', f * Math.pow(2, c / 1200), t, t + 0.6, fl));
  },
  organo(f, t, g) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12, t + 0.02);
    g.gain.setValueAtTime(0.12, t + 0.45); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    [[1, 1], [2, 0.6], [3, 0.35], [4, 0.2]].forEach(([m, v]) => { const h = ctx.createGain(); h.gain.value = v; h.connect(g); osc('sine', f * m, t, t + 0.75, h); });
  },
  campanita(f, t, g) {
    const mg = ctx.createGain();
    mg.gain.setValueAtTime(f * 2.5, t); mg.gain.exponentialRampToValueAtTime(1, t + 1.2);
    env(g, t, 0.22, 1.6, 0.002);
    const car = osc('sine', f * 2, t, t + 1.65, g);
    osc('sine', f * 2 * 3.5, t, t + 1.65, mg); mg.connect(car.frequency);
  },
  videojuego(f, t, g) {
    env(g, t, 0.07, 0.3, 0.002);
    const o = osc('square', f, t, t + 0.32, g);
    o.frequency.setValueAtTime(f * 1.5, t + 0.05); o.frequency.setValueAtTime(f * 2, t + 0.1);
  },
  flauta(f, t, g) {
    const lg = ctx.createGain(); lg.gain.value = f * 0.008;
    env(g, t, 0.3, 0.7, 0.04);
    const o = osc('sine', f, t, t + 0.75, g); osc('sine', 5.5, t, t + 0.75, lg); lg.connect(o.frequency);
  },
  guitarrita(f, t, g) { g.gain.value = 1; pluck(t, f / 2, 0.8, 0.25, g); },
  // Teclado de cumbia villera (2000s): sierras desafinadas tipo acordeón sintetizado,
  // entrada con "subidita" de afinación y vibrato que aparece de a poco. Una cuadrada una octava abajo le da cuerpo.
  cumbia(f, t, g) {
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 1; fl.frequency.value = 1900; fl.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.085, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.25); g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
    const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 6;
    depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(f * 0.012, t + 0.3); lfo.connect(depth);
    [[f * Math.pow(2, -12 / 1200), 'sawtooth', 1], [f * Math.pow(2, 12 / 1200), 'sawtooth', 1], [f / 2, 'square', 0.35]].forEach(([fr, type, vol]) => {
      const v = ctx.createGain(); v.gain.value = vol; v.connect(fl);
      const o = osc(type, fr, t, t + 0.8, v);
      o.frequency.setValueAtTime(fr * 0.89, t); o.frequency.exponentialRampToValueAtTime(fr, t + 0.08);
      o.frequency.setValueAtTime(fr, t + 0.5); o.frequency.exponentialRampToValueAtTime(fr * 0.94, t + 0.78);
      const d = ctx.createGain(); d.gain.value = fr / f; depth.connect(d).connect(o.frequency);
    });
    lfo.start(t); lfo.stop(t + 0.8);
  },
  burbujas(f, t, g) {
    env(g, t, 0.3, 0.25, 0.005);
    const o = osc('sine', f * 0.5, t, t + 0.3, g); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.15);
  },
};
export function playNote(i, t, inst) {
  const g = ctx.createGain(); g.connect(melodyBus); g.connect(reverbSend);
  SOUNDS[inst](mtof(PAD_NOTES[i]), t, g);
}
