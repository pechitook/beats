<script setup>
import { INSTS, PAD_COLORS, LOW } from '../music/constants.js';
import { useStudioStore } from '../stores/studio.js';

const studio = useStudioStore();
</script>

<template>
  <div class="sounds" id="insts">
    <button v-for="(name, k, i) in INSTS" :key="k" :class="['snd', { on: k === studio.inst }]" :style="{ '--c': PAD_COLORS[LOW + (i % 8)] }" @click="studio.setInst(k)"><span class="kc">{{ (i + 1) % 10 }}</span>{{ name }}</button>
  </div>
</template>
