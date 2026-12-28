<script setup>
import { ref, computed } from 'vue';
import { PASOS, nFilas, nombreFila } from '../musica.js';
import { iniciar, sonar } from '../audio.js';
import { useEstudio } from '../store.js';
import { els } from '../visual.js';
import Perilla from './Perilla.vue';

const e = useEstudio();
const roll = ref(null);
const cols = computed(() => e.loop.bars * PASOS);
const filas = computed(() => nFilas(e.P));
const alto = computed(() => (filas.value > 9 ? 18 : 28));
const lista = computed(() => [...Array(filas.value).keys()].reverse());

// Clic en vacío pone una nota, clic en una nota la saca, arrastrar la mueve y desde el borde derecho se estira.
let drag = null, largo = 2;
function celda(ev) {
  const b = roll.value.getBoundingClientRect(), lim = (v, m) => Math.min(m - 1, Math.max(0, Math.floor(v)));
  return { s: lim((ev.clientX - b.left) / b.width * cols.value, cols.value), r: filas.value - 1 - lim((ev.clientY - b.top) / b.height * filas.value, filas.value) };
}
function escuchar(r) { iniciar(); if (!e.sonando) sonar(e.pista, r); }
function bajar(ev) {
  if (ev.button) return;
  ev.preventDefault(); document.activeElement?.blur(); roll.value.setPointerCapture(ev.pointerId);
  const c = celda(ev), notas = e.loop.notes;
  let nota = notas.find(x => x.r === c.r && c.s >= x.s && c.s < x.s + x.d);
  const nueva = !nota; e.foto();
  if (nueva) { notas.push({ ...c, d: e.P.filas ? 1 : Math.min(largo, cols.value - c.s) }); nota = notas[notas.length - 1]; escuchar(c.r); }
  const borde = roll.value.getBoundingClientRect().left + (nota.s + nota.d) / cols.value * roll.value.clientWidth;
  drag = { nota, nueva, c, s0: nota.s, movida: false, estira: !e.P.filas && !nueva && borde - ev.clientX < 7 };
}
function mover(ev) {
  if (!drag) return;
  const c = celda(ev), { nota } = drag;
  if (c.s === drag.c.s && c.r === drag.c.r && !drag.movida) return;
  drag.movida = true;
  if (drag.estira || (drag.nueva && !e.P.filas)) { nota.d = largo = Math.max(1, c.s - nota.s + 1); return; }
  const s = Math.min(cols.value - nota.d, Math.max(0, drag.s0 + c.s - drag.c.s));
  if (c.r !== nota.r) escuchar(c.r);
  nota.s = s; nota.r = c.r;
}
function subir() {
  if (!drag) return;
  const l = e.loop, { nota } = drag;
  if (!drag.nueva && !drag.movida) l.notes = l.notes.filter(x => x !== nota);
  else l.notes = l.notes.filter(x => x === nota || x.s !== nota.s || x.r !== nota.r); // sin notas encimadas
  drag = null; e.guardar();
}
</script>

<template>
  <section class="editor" :style="{ '--c': e.P.c }" :aria-label="'Editor de ' + e.P.name">
    <div class="barra">
      <h2>{{ e.P.name }} <span>en {{ e.cancion.partes[e.parte].nombre }}</span></h2>
      <div class="seg loops" role="group" aria-label="Loop que suena en esta parte">
        <button :class="{ on: e.nLoop == null }" @click="e.usarLoop(null)">Vacío</button>
        <button v-for="(l, i) in e.estado.loops" :key="i" :class="{ on: i === e.nLoop }" @click="e.usarLoop(i)">Loop {{ i + 1 }}</button>
      </div>
      <button class="boton" @click="e.nuevoLoop()">Loop nuevo</button>
      <button v-if="e.loop" class="boton" @click="e.nuevoLoop(e.loop)">Duplicar</button>
      <div v-if="e.loop" class="seg largo" role="group" aria-label="Largo del loop en compases">
        <span>Compases</span><button v-for="b in [1, 2, 4, 8]" :key="b" :class="{ on: b === e.loop.bars }" @click="e.setLargo(b)">{{ b }}</button>
      </div>
      <button class="boton fin" @click="e.deshacer()">Deshacer</button>
      <button v-if="e.loop" class="boton" @click="e.cambiar(() => { e.loop.notes = []; })">Borrar notas</button>
    </div>

    <div class="cuerpo">
      <div v-if="e.loop" class="caja">
        <div class="lienzo" :style="{ minWidth: cols * 7 + 92 + 'px' }">
          <div class="filas"><button v-for="r in lista" :key="r" :class="{ raiz: !e.P.filas && r % 7 === 0 }" :style="{ height: alto + 'px' }" @pointerdown.prevent="escuchar(r)">{{ nombreFila(e.P, r, e.cancion.tono, e.cancion.escala) }}</button></div>
          <div ref="roll" class="roll" :style="{ height: filas * alto + 'px', '--cols': cols, '--filas': filas, '--bars': e.loop.bars }" @pointerdown="bajar" @pointermove="mover" @pointerup="subir" @pointercancel="subir">
            <template v-if="!e.P.filas"><div v-for="r in lista.filter(x => x % 7 === 0)" :key="'r' + r" class="raiz" :style="{ top: (filas - 1 - r) * alto + 'px', height: alto + 'px' }"></div></template>
            <i v-for="(x, i) in e.loop.notes" :key="i" :style="{ left: x.s / cols * 100 + '%', width: `calc(${Math.min(x.d, cols - x.s) / cols * 100}% - 1px)`, top: (filas - 1 - x.r) * alto + 1 + 'px', height: alto - 2 + 'px' }"></i>
            <div class="cursor" :ref="el => (els.roll = el)"></div>
          </div>
        </div>
      </div>
      <div v-else class="nada"><p>{{ e.P.name }} no suena en {{ e.cancion.partes[e.parte].nombre }}.</p><p>Elegí un loop de arriba o creá uno nuevo.</p></div>

      <aside class="sonido">
        <h3>Sonido</h3>
        <div class="sonidos"><button v-for="s in e.P.sonidos" :key="s" :class="{ on: s === e.estado.sonido }" @click="e.ajuste(e.pista, 'sonido', s); escuchar(e.P.filas ? 1 : 0)">{{ s }}</button></div>
        <div class="perillas">
          <Perilla nombre="Brillo" :valor="e.estado.brillo" @cambia="v => e.ajuste(e.pista, 'brillo', v)" />
          <Perilla nombre="Eco" :valor="e.estado.eco" @cambia="v => e.ajuste(e.pista, 'eco', v)" />
          <Perilla nombre="Espacio" :valor="e.estado.espacio" @cambia="v => e.ajuste(e.pista, 'espacio', v)" />
        </div>
      </aside>
    </div>
  </section>
</template>
