<script setup>
import { computed } from 'vue';
import { VARIANTS } from '../music/constants.js';
import { useStudioStore } from '../stores/studio.js';
import { useFeaturesStore } from '../stores/features.js';
import { els } from '../composables/useVisuals.js';

const props = defineProps({
  layer: { type: Object, required: true },
  letter: { type: String, required: true },
});
const studio = useStudioStore();
const features = useFeaturesStore();
const on = computed(() => !!studio.layers[props.layer.id]);
const current = computed(() => (studio.variants[props.layer.id] || 0) % VARIANTS[props.layer.id].length);
</script>

<template>
  <div class="lcell">
    <button class="layer chunk" :class="{ on }" :style="{ '--c': layer.c }" :ref="(el) => (els.layers[layer.id] = el)" @click="studio.toggleLayer(layer.id)"><span class="kc">{{ letter }}</span><span class="e">{{ layer.e }}</span><span class="nm">{{ layer.name }}</span></button>
    <div v-if="features.on.variantes" class="vars" :style="{ '--c': layer.c }">
      <button v-for="(vt, j) in VARIANTS[layer.id]" :key="j" :class="{ on: j === current }" @click="studio.setVariant(layer.id, j)">{{ vt.name }}</button>
    </div>
  </div>
</template>
