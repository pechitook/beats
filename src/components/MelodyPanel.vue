<script setup>
import { useMelodyStore } from '../stores/melody.js';
import { useFeaturesStore } from '../stores/features.js';
import SoundPicker from './SoundPicker.vue';
import PadGrid from './PadGrid.vue';
import Sequencer from './Sequencer.vue';
import LatencySlider from './LatencySlider.vue';

const melody = useMelodyStore();
const features = useFeaturesStore();

function clearAll() {
  if (confirm('¿Borrar toda la melodía?')) melody.clear();
}
</script>

<template>
  <section class="panel p-melodia">
    <h2>🌈 melodía</h2>
    <SoundPicker v-if="features.on.sonidos" />
    <PadGrid />
    <Sequencer />
    <LatencySlider v-if="features.on.retraso" />

    <div class="tools">
      <button class="btn chunk" id="rec" :class="{ on: melody.recording }" @click="melody.toggleRec()"><span class="rd"></span><span>{{ melody.recording ? 'parar de grabar' : 'grabar melodía' }}</span></button>
      <button class="btn chunk" id="undo" @click="melody.undo()">↩️ deshacer</button>
      <button class="btn chunk" id="clear" @click="clearAll">🗑️ borrar todo</button>
      <span class="hint">tocá la grilla para poner o sacar notas</span>
    </div>
  </section>
</template>
