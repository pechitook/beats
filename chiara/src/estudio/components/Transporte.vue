<script setup>
import { ref } from 'vue';
import { TONOS } from '../musica.js';
import { useEstudio } from '../store.js';
import { els } from '../visual.js';
const e = useEstudio();
const elegido = ref(null);
function abrir(ev) {
  const f = ev.target.files[0];
  ev.target.value = ''; // para poder elegir el mismo archivo dos veces
  if (f) e.importar(f);
}
</script>

<template>
  <header class="transporte">
    <div class="titulo">
      <span class="marca">Estudio de Chiara</span>
      <input v-model="e.cancion.nombre" class="nombre" aria-label="Nombre de la canción" @change="e.guardar()">
      <div class="archivo">
        <button @click="e.cancionNueva()">Canción nueva</button>
        <button title="Abrir una canción exportada en otra compu" @click="elegido.click()">Importar</button>
        <button title="Bajar la canción en un archivo para seguirla en otra compu" @click="e.exportar()">Exportar</button>
        <input ref="elegido" type="file" accept=".json,application/json" hidden @change="abrir">
      </div>
    </div>

    <div class="grupo">
      <button class="play" :class="{ on: e.sonando }" :aria-label="e.sonando ? 'Parar' : 'Reproducir'" @click="e.togglePlay()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect v-if="e.sonando" x="6" y="6" width="12" height="12" rx="1.5" /><path v-else d="M8 5v14l11-7z" /></svg>
      </button>
      <button class="boton rec" :class="{ on: e.grabando }" :aria-pressed="e.grabando" @click="e.toggleGrabar()"><i></i>Grabar notas <kbd>C</kbd></button>
      <div class="seg" role="group" aria-label="Qué se reproduce">
        <button :class="{ on: e.modo === 'parte' }" @click="e.modo = 'parte'">Repetir parte</button>
        <button :class="{ on: e.modo === 'cancion' }" @click="e.modo = 'cancion'">Canción entera</button>
      </div>
    </div>

    <div class="grupo lecturas">
      <div class="lectura"><span>Compás</span><b class="compas" :ref="el => (els.compas = el)">1.1</b><div class="nivel"><i :ref="el => (els.nivel = el)"></i></div></div>
      <label class="lectura"><span>Tempo</span><input type="number" min="60" max="180" :value="e.cancion.bpm" @change="e.setBpm(+$event.target.value); $event.target.value = e.cancion.bpm"></label>
      <div class="lectura"><span>Tono <kbd>←</kbd> <kbd>→</kbd></span>
        <div class="tono">
          <button aria-label="Bajar medio tono" @click="e.transponer(-1)">−</button>
          <b>{{ TONOS[e.cancion.tono] }}</b>
          <button aria-label="Subir medio tono" @click="e.transponer(1)">+</button>
          <button class="escala" title="Cambiar entre menor y mayor" @click="e.cambiar(c => { c.escala = c.escala === 'menor' ? 'mayor' : 'menor'; })">{{ e.cancion.escala }}</button>
        </div>
      </div>
    </div>
    <p v-if="e.aviso" class="aviso" role="status">{{ e.aviso }}</p>
  </header>
</template>
