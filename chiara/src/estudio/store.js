import { defineStore } from 'pinia';
import { toRaw } from 'vue';
import { store as disco } from '../lib/storage.js';
import { ejemplo, PISTA, PISTAS, PASOS, nFilas } from './musica.js';
import { aArchivo, deTexto } from './archivo.js';
import * as audio from './audio.js';
import { vista, brillar } from './visual.js';

const historial = [];
let relojAviso = 0;
const copia = x => JSON.parse(JSON.stringify(x));

export const useEstudio = defineStore('estudio', {
  state: () => ({
    cancion: disco.get('cancion', null) || ejemplo(),
    pista: 'melodia', // la que se edita y se toca con el teclado
    parte: 0,         // la parte elegida en pantalla
    sonando: false, parteSonando: null, enCola: null,
    modo: 'parte',    // 'parte' repite una sola; 'cancion' recorre todas
    grabando: false, octava: 0,
    aviso: '',        // mensaje corto debajo de la barra
  }),
  getters: {
    P: s => PISTA[s.pista],
    estado: s => s.cancion.pistas[s.pista],
    nLoop: s => s.cancion.partes[s.parte].clips[s.pista],
    loop() { return this.nLoop == null ? null : this.estado.loops[this.nLoop]; },
  },
  actions: {
    foto() { historial.push(copia(toRaw(this.cancion))); if (historial.length > 80) historial.shift(); },
    guardar() { disco.set('cancion', this.cancion); audio.ajustar(); },
    cambiar(fn) { this.foto(); fn(this.cancion); this.guardar(); },
    deshacer() {
      const h = historial.pop(); if (!h) return;
      const partes = this.cancion.partes.length;
      this.cancion = h; this.parte = Math.min(this.parte, h.partes.length - 1);
      if (this.sonando && h.partes.length < partes) audio.parteBorrada(h.partes.length);
      this.guardar();
    },

    play() { audio.arrancar(this.parte); this.sonando = true; this.parteSonando = this.parte; },
    stop() { audio.parar(); this.sonando = this.grabando = false; this.parteSonando = this.enCola = null; },
    togglePlay() { this.sonando ? this.stop() : this.play(); },
    toggleGrabar() {
      this.grabando = !this.grabando;
      if (this.grabando && !this.loop) this.nuevoLoop();
      if (this.grabando && !this.sonando) this.play();
    },
    irAParte(i) {
      if (!this.cancion.partes[i]) return;
      this.parte = i;
      if (this.sonando) { this.enCola = i === this.parteSonando ? null : i; audio.encolar(this.enCola); }
    },

    togglePista(id) { const e = this.cancion.pistas[id]; e.on = !e.on; this.guardar(); },
    elegir(id, parte = this.parte) { this.pista = id; this.parte = parte; if (this.octava && nFilas(PISTA[id]) < 15) this.octava = 0; },
    ajuste(id, k, v) { this.cancion.pistas[id][k] = v; this.guardar(); },
    transponer(d) { this.cambiar(c => { c.tono = (c.tono + d + 12) % 12; }); },
    setBpm(v) { if (v) { this.cancion.bpm = Math.min(180, Math.max(60, Math.round(v))); this.guardar(); } },

    avisar(t) { this.aviso = t; clearTimeout(relojAviso); relojAviso = setTimeout(() => { this.aviso = ''; }, 6000); },
    exportar() {
      const f = aArchivo(toRaw(this.cancion)), a = document.createElement('a');
      a.href = URL.createObjectURL(f); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      this.avisar(`Exportada como ${f.name}. Pasá ese archivo a la otra compu e importalo ahí.`);
    },
    async importar(archivo) {
      let c;
      try { c = deTexto(await archivo.text()); } catch (e) { this.avisar(`${archivo.name} no es una canción del estudio. Elegí un .json hecho con Exportar.`); return; }
      this.ponerCancion(c);
      this.avisar(`Importada: ${c.nombre}. Con Deshacer vuelve la anterior.`);
    },
    // Reemplaza la canción entera y vuelve la pantalla a un estado válido para la nueva.
    ponerCancion(c) {
      if (this.sonando) this.stop();
      this.foto();
      this.cancion = c; this.parte = 0; this.octava = 0; this.modo = 'parte'; this.guardar();
    },
    // Arranca de cero y conserva los sonidos elegidos. Con Deshacer vuelve la anterior.
    cancionNueva() {
      const c = copia(toRaw(this.cancion));
      Object.values(c.pistas).forEach(p => { p.loops = []; p.on = true; });
      c.nombre = 'Sin título';
      c.partes = [{ nombre: 'Parte 1', bars: 4, clips: Object.fromEntries(PISTAS.map(p => [p.id, null])) }];
      this.pista = 'bateria'; this.ponerCancion(c);
    },

    // ---- partes
    agregarParte() {
      this.cambiar(c => { const p = c.partes[this.parte]; c.partes.splice(this.parte + 1, 0, { ...copia(p), nombre: 'Parte nueva' }); });
      if (this.sonando) this.stop();
      this.parte++;
    },
    quitarParte(i) {
      if (this.cancion.partes.length < 2) return;
      if (this.sonando) this.stop();
      this.cambiar(c => c.partes.splice(i, 1));
      this.parte = Math.min(this.parte, this.cancion.partes.length - 1);
    },

    // ---- loops
    usarLoop(i) { this.cambiar(c => { c.partes[this.parte].clips[this.pista] = i; }); },
    nuevoLoop(base) {
      this.cambiar(c => {
        const l = c.pistas[this.pista].loops; l.push(base ? copia(base) : { bars: 4, notes: [] });
        c.partes[this.parte].clips[this.pista] = l.length - 1;
      });
    },
    setLargo(bars) {
      this.cambiar(() => {
        const l = this.loop, viejo = l.bars * PASOS;
        // Al alargar se repite lo que había; al acortar se recorta.
        if (bars > l.bars) for (let k = 1; k < bars / l.bars; k++) l.notes.push(...l.notes.filter(x => x.s < viejo).map(x => ({ ...x, s: x.s + k * viejo })));
        l.bars = bars; l.notes = l.notes.filter(x => x.s < bars * PASOS);
      });
    },

    // ---- tocar en vivo. Devuelve una función para cuando se suelta la tecla.
    tocar(r) {
      if (r >= nFilas(this.P)) return null;
      audio.iniciar(); audio.sonar(this.pista, r); brillar(this.pista);
      const loop = this.loop;
      if (!this.grabando || !this.sonando || !loop || !vista.ev) return null;
      const pos = (audio.reloj() - vista.ev.t) / audio.durPaso(), d = Math.round(pos);
      const s = (vista.ev.paso + d) % (loop.bars * PASOS), inicio = audio.reloj();
      if (this.parteSonando !== this.parte || loop.notes.some(x => x.s === s && x.r === r)) return null;
      this.foto(); loop.notes.push({ s, r, d: 1 });
      const nota = loop.notes[loop.notes.length - 1];
      audio.noRepetir(vista.ev.abs + d, this.pista, r); this.guardar();
      return () => { if (!this.P.filas) { nota.d = Math.max(1, Math.round((audio.reloj() - inicio) / audio.durPaso())); this.guardar(); } };
    },
  },
});
