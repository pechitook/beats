<script setup>
import { useStudioStore } from '../stores/studio.js';

const studio = useStudioStore();
</script>

<template>
  <label class="lat">🎧 corregir retraso <input type="range" id="lat" min="0" max="400" step="10" aria-label="Corregir retraso de auriculares" :value="studio.latencyMs" @input="studio.setLatency(+$event.target.value)"><output id="lat-out">{{ studio.latencyMs ? `${studio.latencyMs} ms` : 'nada' }}</output></label>
</template>
