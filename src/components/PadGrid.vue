<script setup>
import { PAD_COLORS, PAD_KEYS, LOW, NROWS } from '../music/constants.js';
import { useMelodyStore } from '../stores/melody.js';
import { useFeaturesStore } from '../stores/features.js';
import { els, ripple } from '../composables/useVisuals.js';

const melody = useMelodyStore();
const features = useFeaturesStore();

const all = [...Array(NROWS).keys()];
const highPads = all.slice(LOW);   // notas agudas: grilla de 4 columnas
const lowPads = all.slice(0, LOW); // graves (Z–B): grilla de 5 columnas

function press(i) {
  melody.hitPad(i);
  ripple(i);
}
</script>

<template>
  <div class="pads" id="pads">
    <button v-for="i in highPads" :key="i" class="pad" :style="{ '--c': PAD_COLORS[i] }" :aria-label="'Nota ' + (i + 1)" :ref="(el) => (els.pads[i] = el)" @pointerdown.prevent="press(i)"><span class="kc">{{ PAD_KEYS[i].toUpperCase() }}</span></button>
  </div>
  <template v-if="features.on.graves">
  <div class="lowlbl">🐋 graves</div>
  <div class="pads low" id="pads-low">
    <button v-for="i in lowPads" :key="i" class="pad" :style="{ '--c': PAD_COLORS[i] }" :aria-label="'Nota ' + (i + 1)" :ref="(el) => (els.pads[i] = el)" @pointerdown.prevent="press(i)"><span class="kc">{{ PAD_KEYS[i].toUpperCase() }}</span></button>
  </div>
  </template>
</template>
