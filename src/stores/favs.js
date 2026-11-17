// Favoritas: melodías guardadas en localStorage, con exportar/importar en archivo JSON.
import { defineStore } from 'pinia';
import { toRaw } from 'vue';
import { store } from '../lib/storage.js';
import { LOOP, LAYERS, VIBES, INSTS, VARIANTS, NROWS, FAV_EMOJIS } from '../music/constants.js';
import { shiftOld, useMelodyStore } from './melody.js';
import { useStudioStore } from './studio.js';

// Normaliza una favorita (la del archivo, la guardada o la nueva). v:2 = 13 notas; sin versión = formato viejo de 8 notas.
export function sanitizeFav(f) {
  if (!f || !Array.isArray(f.melody)) return null;
  const layers = useStudioStore().layers;
  const mel = f.v === 2 ? Array.from({ length: LOOP }, (_, p) =>
    [...new Set((Array.isArray(f.melody[p]) ? f.melody[p] : []).filter(n => Number.isInteger(n) && n >= 0 && n < NROWS))])
    : shiftOld(f.melody);
  const lay = {};
  LAYERS.forEach(l => { lay[l.id] = f.layers ? !!f.layers[l.id] : !!layers[l.id]; });
  return {
    v: 2,
    id: String(f.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).slice(0, 40),
    name: String(f.name || 'melodía').slice(0, 40),
    emoji: FAV_EMOJIS.includes(f.emoji) ? f.emoji : '⭐',
    melody: mel,
    inst: INSTS[f.inst] ? f.inst : 'marimba',
    vibe: VIBES[f.vibe] ? f.vibe : 'playa',
    layers: lay,
    variants: Object.fromEntries(LAYERS.map(l => [l.id, Number.isInteger(f.variants?.[l.id]) ? Math.abs(f.variants[l.id]) % VARIANTS[l.id].length : 0])),
    date: String(f.date || new Date().toISOString()),
  };
}

export const useFavsStore = defineStore('favs', {
  state: () => ({
    favs: (store.get('favs', []) || []).map(sanitizeFav).filter(Boolean),
  }),
  actions: {
    save() { store.set('favs', this.favs); },
    saveFav() {
      const studio = useStudioStore();
      const melody = useMelodyStore().melody;
      if (!melody.some(s => s.length)) { alert('La melodía está vacía: toquen algunas notas primero 🎵'); return; }
      this.favs.unshift(sanitizeFav({
        v: 2, name: `melodía ${this.favs.length + 1}`, emoji: FAV_EMOJIS[Math.floor(Math.random() * FAV_EMOJIS.length)],
        melody, inst: studio.inst, vibe: studio.vibe, layers: studio.layers, variants: studio.variants, date: new Date().toISOString(),
      }));
      this.save();
    },
    loadFav(f) {
      const melody = useMelodyStore();
      melody.snap(); melody.melody = f.melody.map(s => [...s]); melody.save();
      useStudioStore().loadPreset(f);
    },
    renameFav(f, value) { f.name = value.slice(0, 40); this.save(); },
    deleteFav(f) { this.favs = this.favs.filter(x => toRaw(x) !== toRaw(f)); this.save(); },
    exportFavs() {
      if (!this.favs.length) { alert('Todavía no hay favoritas para bajar.'); return; }
      const blob = new Blob([JSON.stringify({ app: 'estudio-de-roma', version: 2, favs: this.favs }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `melodias-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    async importFavs(file) {
      try {
        const data = JSON.parse(await file.text());
        const list = (Array.isArray(data) ? data : data.favs || []).map(sanitizeFav).filter(Boolean);
        const ids = new Set(this.favs.map(f => f.id));
        const nuevas = list.filter(f => !ids.has(f.id));
        this.favs = [...nuevas, ...this.favs]; this.save();
        alert(nuevas.length ? `Listo: ${nuevas.length} melodía(s) nuevas 🎉` : 'Esas melodías ya estaban guardadas.');
      } catch (e) { alert('Ese archivo no parece de melodías.'); }
    },
  },
});
