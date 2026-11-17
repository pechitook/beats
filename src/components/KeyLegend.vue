<script setup>
import { useFeaturesStore, MENU_KEY } from '../stores/features.js';

const features = useFeaturesStore();
</script>

<template>
  <footer class="keys">
    <span>A–K notas</span><span v-if="features.on.graves">Z–B graves</span><span>Q–T capas</span><span v-if="features.on.variantes">⇧ + Q–T variantes</span><span v-if="features.on.sonidos">1–0 sonidos</span><span>espacio play</span><span>− / + volumen</span><span>{{ MENU_KEY }} más cosas</span>
  </footer>
</template>
