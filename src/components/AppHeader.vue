<script setup>
import { VIBES, PAD_COLORS, LOW } from '../music/constants.js';
import { useStudioStore } from '../stores/studio.js';
import { els } from '../composables/useVisuals.js';
import { useFeaturesStore, MENU_KEY } from '../stores/features.js';

const studio = useStudioStore();
const features = useFeaturesStore();

// Título con letras de colores, tomadas de las notas agudas (como antes).
const TITLE = 'estudio de Roma';
const COLS = PAD_COLORS.slice(LOW);
const letters = (() => {
  let k = 0;
  return [...TITLE].map(ch => (ch === ' ' ? { ch } : { ch, color: COLS[k++ % COLS.length] }));
})();
</script>

<template>
  <header class="top">
    <h1 class="brand"><span id="beatmic" :ref="(el) => (els.beatmic = el)">🎤</span><span id="brand-text"><template v-for="(l, i) in letters" :key="i"><span v-if="l.color" :style="{ color: l.color }">{{ l.ch }}</span><template v-else>{{ l.ch }}</template></template></span></h1>

    <div class="seg" id="vibes">
      <button v-for="(v, k) in VIBES" :key="k" :class="['chunk', { on: k === studio.vibe }]" @click="studio.setVibe(k)">{{ v.name }}</button>
    </div>

    <label class="vol chunk">🔈<input type="range" id="master" min="0" max="1.5" step="0.05" aria-label="Volumen general" :value="studio.masterVol" @input="studio.setMaster(+$event.target.value)">🔊</label>

    <button class="playbtn chunk" id="play" :class="{ on: studio.playing }" :aria-label="studio.playing ? 'Stop' : 'Play'" @click="studio.togglePlay()">
      <svg v-if="studio.playing" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>
      <svg v-else viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>
    </button>

    <button class="more chunk" id="more" @click="features.openMenu()">✨ más <span class="kc">{{ MENU_KEY }}</span></button>
  </header>
</template>
