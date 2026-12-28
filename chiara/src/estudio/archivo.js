// Pasar canciones entre computadoras: un JSON con todo lo editable (notas, loops, partes, sonidos, tempo y tono).
import { PISTAS, PASOS, ESCALAS, nFilas } from './musica.js';

const APP = 'estudio-de-chiara';
const texto = (v, def) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 60) : def);
const num = (v, min, max, def) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def);
const uno = (v, lista, def) => (lista.includes(v) ? v : def);
const lista = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);

export function aArchivo(cancion) {
  const nombre = cancion.nombre.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'cancion';
  return new File([JSON.stringify({ app: APP, version: 1, cancion }, null, 1)], nombre + '.json', { type: 'application/json' });
}

function leerLoop(l, p) {
  const bars = uno(l?.bars, [1, 2, 4, 8], 4), vistas = new Set();
  const notes = lista(l?.notes, 5000).filter(x => {
    const ok = Number.isInteger(x?.s) && x.s >= 0 && x.s < bars * PASOS && Number.isInteger(x.r) && x.r >= 0 && x.r < nFilas(p) && !vistas.has(x.s + ':' + x.r);
    if (ok) vistas.add(x.s + ':' + x.r);
    return ok;
  }).map(x => ({ s: x.s, r: x.r, d: Math.round(num(x.d, 1, bars * PASOS - x.s, 1)) }));
  return { bars, notes };
}

// El archivo viene de otra compu: se toma solo lo que el estudio entiende. Si no es una canción, tira un error.
export function deTexto(json) {
  const datos = JSON.parse(json), c = datos?.cancion;
  if (datos?.app !== APP || !c?.pistas || !Array.isArray(c.partes) || !c.partes.length) throw new Error('no es una canción del estudio');
  const pistas = Object.fromEntries(PISTAS.map(p => {
    const t = c.pistas[p.id] || {};
    return [p.id, {
      loops: lista(t.loops, 100).map(l => leerLoop(l, p)), sonido: uno(t.sonido, p.sonidos, p.sonidos[0]), on: t.on !== false,
      vol: num(t.vol, 0, 1, 0.7), brillo: num(t.brillo, 0, 1, 0.8), eco: num(t.eco, 0, 1, 0), espacio: num(t.espacio, 0, 1, 0.2),
    }];
  }));
  const partes = lista(c.partes, 100).map((x, i) => ({
    nombre: texto(x?.nombre, 'Parte ' + (i + 1)), bars: uno(x?.bars, [2, 4, 8, 16], 4),
    clips: Object.fromEntries(PISTAS.map(p => { const n = x?.clips?.[p.id]; return [p.id, Number.isInteger(n) && pistas[p.id].loops[n] ? n : null]; })),
  }));
  return { nombre: texto(c.nombre, 'Sin título'), bpm: Math.round(num(c.bpm, 60, 180, 112)), tono: Math.round(num(c.tono, 0, 11, 9)), escala: uno(c.escala, Object.keys(ESCALAS), 'menor'), pistas, partes };
}
