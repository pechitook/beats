<script setup>
import { reactive } from 'vue';
import Transporte from './estudio/components/Transporte.vue';
import Arreglo from './estudio/components/Arreglo.vue';
import Editor from './estudio/components/Editor.vue';
import Teclas from './estudio/components/Teclas.vue';
import { useTeclado } from './estudio/teclado.js';
import { useVisual } from './estudio/visual.js';

const apretadas = reactive(new Set());
useTeclado(apretadas);
useVisual();
</script>

<template>
  <div class="estudio">
    <Transporte />
    <Arreglo />
    <Editor />
    <Teclas :apretadas="apretadas" />
  </div>
</template>
