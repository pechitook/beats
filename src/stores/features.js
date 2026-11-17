// Funciones que se prenden y apagan desde el menú (⌘K / Ctrl+K). La UI arranca simple y se va agregando.
import { defineStore } from 'pinia';
import { store } from '../lib/storage.js';
import { useVoiceStore } from './voice.js';
import { useSongStore } from './song.js';

// Cómo se ve el atajo en esta compu.
export const MENU_KEY = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl+K';

export const FEATURES = [
  { id: 'graves', e: '🐋', name: 'graves', d: '5 notas más graves (teclas Z–B)' },
  { id: 'favoritas', e: '⭐', name: 'melodías extras', d: 'guardar, cargar y compartir melodías' },
  { id: 'sonidos', e: '🎹', name: 'sonidos', d: 'elegir el instrumento de la melodía (1–0)' },
  { id: 'variantes', e: '🎛️', name: 'capas con modificadores', d: 'clap-clap, redoble, saltarín…' },
  { id: 'retraso', e: '🎧', name: 'corregir retraso', d: 'para auriculares Bluetooth' },
  { id: 'voz', e: '🎙️', name: 'voz y letra', d: 'micrófono con efectos y la letra' },
  { id: 'grabar', e: '💿', name: 'grabar canción', d: 'grabar y bajar en MP3' },
];

export const useFeaturesStore = defineStore('features', {
  state: () => {
    const saved = store.get('features', {});
    return {
      on: Object.fromEntries(FEATURES.map(f => [f.id, !!saved[f.id]])),
      menuOpen: false,
    };
  },
  actions: {
    toggle(id) {
      this.on[id] = !this.on[id]; store.set('features', this.on);
      // Lo que se esconde no puede quedar andando sin que se vea.
      if (!this.on.voz) { const v = useVoiceStore(); if (v.micOn) v.toggleMic(); }
      if (!this.on.grabar) { const s = useSongStore(); if (s.recording) s.toggle(); }
    },
    openMenu() { this.menuOpen = true; },
    closeMenu() { this.menuOpen = false; },
  },
});
