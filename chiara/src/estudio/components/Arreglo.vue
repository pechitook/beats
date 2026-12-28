<script setup>
import { PISTAS } from '../musica.js';
import { useEstudio } from '../store.js';
import { els } from '../visual.js';
import Clip from './Clip.vue';
const e = useEstudio();
const loopDe = (id, parte) => e.cancion.pistas[id].loops[parte.clips[id]];
</script>

<template>
  <section class="arreglo" aria-label="Partes de la canción">
    <div class="tabla" :style="{ gridTemplateColumns: `240px ${e.cancion.partes.map(p => `minmax(150px, ${p.bars}fr)`).join(' ')} 44px`, minWidth: 288 + e.cancion.partes.length * 154 + 'px' }">
      <div class="esquina">Pistas</div>
      <div v-for="(p, i) in e.cancion.partes" :key="'h' + i" class="parte" :class="{ elegida: i === e.parte, suena: i === e.parteSonando, espera: i === e.enCola }">
        <button class="tecla chica" :aria-label="'Ir a ' + p.nombre" @click="e.irAParte(i)">{{ i + 1 }}</button>
        <input v-model="p.nombre" :aria-label="'Nombre de la parte ' + (i + 1)" @focus="e.sonando || (e.parte = i)" @change="e.guardar()">
        <select :value="p.bars" :aria-label="'Compases de ' + p.nombre" title="Compases" @change="e.cambiar(() => { p.bars = +$event.target.value; }); $event.target.blur()"><option v-for="b in [2, 4, 8, 16]" :key="b" :value="b">{{ b }} c.</option></select>
        <button v-if="e.cancion.partes.length > 1" class="quitar" :aria-label="'Quitar ' + p.nombre" @click="e.quitarParte(i)">×</button>
      </div>
      <button class="mas" aria-label="Agregar una parte" title="Agregar una parte" @click="e.agregarParte()">+</button>

      <template v-for="(t, f) in PISTAS" :key="t.id">
        <div class="pista" :class="{ on: e.cancion.pistas[t.id].on, elegida: t.id === e.pista }" :style="{ '--c': t.c, gridRow: f + 2 }">
          <button class="tecla" :ref="el => (els.teclas[t.id] = el)" :aria-pressed="e.cancion.pistas[t.id].on" :aria-label="'Prender o apagar ' + t.name" @click="e.togglePista(t.id)">{{ t.key }}</button>
          <button class="quien" @click="e.elegir(t.id)"><b>{{ t.name }}</b><small>{{ e.cancion.pistas[t.id].sonido }}</small></button>
          <input type="range" min="0" max="1" step="0.01" :aria-label="'Volumen de ' + t.name" :value="e.cancion.pistas[t.id].vol" :style="{ '--v': e.cancion.pistas[t.id].vol * 100 + '%' }" @input="e.ajuste(t.id, 'vol', +$event.target.value)" @change="$event.target.blur()">
        </div>
        <button v-for="(p, i) in e.cancion.partes" :key="t.id + i" class="clip" :style="{ '--c': t.c, gridRow: f + 2, gridColumn: i + 2 }"
          :class="{ vacio: !loopDe(t.id, p), off: !e.cancion.pistas[t.id].on, elegido: t.id === e.pista && i === e.parte }"
          :aria-label="`${t.name} en ${p.nombre}: ${loopDe(t.id, p) ? 'loop ' + (p.clips[t.id] + 1) : 'vacío'}`" @click="e.elegir(t.id, i)">
          <template v-if="loopDe(t.id, p)"><span class="num">{{ p.clips[t.id] + 1 }}</span><Clip :p="t" :loop="loopDe(t.id, p)" :bars="p.bars" /></template>
        </button>
      </template>

      <div v-for="(p, i) in e.cancion.partes" :key="'ph' + i" class="riel" :style="{ gridColumn: i + 2 }"><div class="cursor" :ref="el => (els.partes[i] = el)"></div></div>
    </div>
  </section>
</template>
