// Letra: texto libre que se guarda solo en localStorage.
import { defineStore } from 'pinia';
import { store } from '../lib/storage.js';

export const useLyricsStore = defineStore('lyrics', {
  state: () => ({ text: store.get('lyrics', '') }),
  actions: {
    setText(v) { this.text = v; store.set('lyrics', v); },
  },
});
