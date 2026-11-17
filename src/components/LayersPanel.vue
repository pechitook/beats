<script setup>
import { LAYERS, LAYER_KEYS } from '../music/constants.js';
import LayerCell from './LayerCell.vue';
</script>

<template>
  <section class="panel p-capas">
    <h2>🎛️ capas</h2>
    <div class="layers" id="layers">
      <LayerCell v-for="(l, i) in LAYERS" :key="l.id" :layer="l" :letter="LAYER_KEYS[i].toUpperCase()" />
    </div>
  </section>
</template>
