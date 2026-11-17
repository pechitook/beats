// Melodía de la grilla (13 notas × 32 pasos): edición, deshacer, grabación desde los pads y persistencia.
import { defineStore } from 'pinia';
import { store } from '../lib/storage.js';
import { LOOP, LOW, VIBES } from '../music/constants.js';
import { initAudio, getCtx } from '../audio/engine.js';
import { playNote } from '../audio/instruments.js';
import { lastHit, schedulerPos, addSkip } from '../audio/sequencer.js';
import { useStudioStore } from './studio.js';

// Antes había 8 notas (índices 0–7); ahora esas mismas notas están corridas LOW lugares.
export function shiftOld(m) {
  return Array.from({ length: LOOP }, (_, p) =>
    [...new Set((Array.isArray(m[p]) ? m[p] : []).filter(n => Number.isInteger(n) && n >= 0 && n < 8))].map(n => n + LOW));
}

// Historial de deshacer: fuera de Pinia (no lo mira la UI, y no hace falta que sea reactivo).
const history = [];

export const useMelodyStore = defineStore('melody', {
  state: () => {
    const oldMel = store.get('melody', null);
    return {
      melody: store.get('mel', null) || (Array.isArray(oldMel) ? shiftOld(oldMel) : Array.from({ length: LOOP }, () => [])),
      recording: false,
    };
  },
  actions: {
    snap() { history.push(this.melody.map(s => [...s])); if (history.length > 60) history.shift(); },
    save() { store.set('mel', this.melody); },
    has(p, n) { return this.melody[p].includes(n); },
    toggleCell(p, n) {
      this.snap();
      if (this.melody[p].includes(n)) this.melody[p] = this.melody[p].filter(x => x !== n);
      else this.melody[p].push(n); // en silencio: suena cuando le toca en el loop
      this.save();
    },
    // Mover una nota mientras se arrastra (sin guardar: se guarda al soltar, como antes).
    moveNote(p0, n0, p1, n1) {
      this.melody[p0] = this.melody[p0].filter(x => x !== n0);
      this.melody[p1].push(n1);
    },
    undo() {
      const h = history.pop();
      if (h) { this.melody = h; this.save(); }
    },
    clear() {
      this.snap();
      this.melody = Array.from({ length: LOOP }, () => []);
      this.save();
    },
    toggleRec() {
      this.recording = !this.recording;
      const studio = useStudioStore();
      if (this.recording && !studio.playing) studio.play();
    },
    // Pad tocado: suena, y si se está grabando (con reproducción) se anota en el paso que se escucha.
    hitPad(i) {
      const studio = useStudioStore();
      initAudio();
      const ctx = getCtx();
      playNote(i, ctx.currentTime, studio.inst);
      lastHit[i] = ctx.currentTime;
      if (this.recording && studio.playing) {
        // Se resta el retraso de los auriculares: tocamos lo que escuchamos tarde.
        const rate = VIBES[studio.vibe].melRate || 1;
        const { pos, absStep } = schedulerPos(studio.latencyMs / 1000);
        const frac = pos / rate;
        const r = Math.round(frac), p = ((r % LOOP) + LOOP) % LOOP;
        if (!this.melody[p].includes(i)) {
          this.snap(); this.melody[p].push(i);
          if (r * rate >= absStep) addSkip(r * rate + ':' + i);
          this.save();
        }
      }
    },
  },
});
