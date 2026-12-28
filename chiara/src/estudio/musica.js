// Teoría y datos: pistas, sonidos, escalas y la canción de ejemplo.
// Las notas se guardan como grados de la escala (r), no como notas fijas: por eso cambiar el tono transpone todo.
export const TONOS = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
export const ESCALAS = { menor: [0, 2, 3, 5, 7, 8, 10], mayor: [0, 2, 4, 5, 7, 9, 11] };
export const PASOS = 16; // por compás

export const PISTAS = [
  { id: 'bateria', name: 'Batería', key: 'Q', c: '#FF6A55', filas: ['Bombo', 'Caja', 'Clap', 'Hat', 'Hat abierto', 'Tom'], sonidos: ['Pop', 'K-pop', 'Urbano', 'Trap', 'House', 'Lo-fi'] },
  { id: 'percusion', name: 'Percusión', key: 'W', c: '#FFA63D', filas: ['Shaker', 'Conga grave', 'Conga aguda', 'Clave', 'Cencerro'], sonidos: ['Latina', 'Digital'] },
  { id: 'bajo', name: 'Bajo', key: 'E', c: '#F0D050', n: 8, base: 36, sonidos: ['Bajo pop', 'Funk', 'Sub 808', 'Redondo', 'Reese', 'Ácido'] },
  { id: 'acordes', name: 'Acordes', key: 'R', c: '#4CC9A4', n: 7, base: 60, acorde: true, sonidos: ['Piano pop', 'Supersaw', 'Piano eléctrico', 'Pad', 'Stab', 'Cuerdas'] },
  { id: 'melodia', name: 'Melodía', key: 'T', c: '#58A8FF', n: 16, base: 60, sonidos: ['Pluck', 'Voz', 'Supersaw', 'Piano pop', 'Lead', 'Campana', 'Flauta', 'Piano eléctrico'] },
  { id: 'coro', name: 'Segunda voz', key: 'Y', c: '#E77BE0', n: 16, base: 60, sonidos: ['Cuerdas', 'Voz', 'Flauta', 'Campana', 'Lead', 'Pluck'] },
];
export const PISTA = Object.fromEntries(PISTAS.map(p => [p.id, p]));
export const TECLAS = 'ASDFGHJKL';
export const nFilas = p => (p.filas ? p.filas.length : p.n);

export function midi(p, r, tono, escala) {
  const e = ESCALAS[escala];
  return p.base + (tono > 6 ? tono - 12 : tono) + 12 * Math.floor(r / 7) + e[r % 7];
}
// Acorde de tres notas sobre el grado r, plegado para que los cambios queden cerca unos de otros.
export function acorde(p, r, tono, escala) {
  return [0, 2, 4].map(k => { let m = midi(p, r + k, tono, escala); while (m > 67) m -= 12; while (m < 55) m += 12; return m; }).sort((a, b) => a - b);
}
export function nombreFila(p, r, tono, escala) {
  if (p.filas) return p.filas[r];
  if (!p.acorde) return TONOS[midi(p, r, tono, escala) % 12];
  const [a, b, c] = [0, 2, 4].map(k => midi(p, r + k, tono, escala));
  return TONOS[a % 12] + (c - a === 6 ? ' dim' : b - a === 3 ? ' menor' : '');
}

// ---------- canción de ejemplo ----------
const n = (s, r, d = 1) => ({ s, r, d });
const rep = (compases, fn) => Array.from({ length: compases }, (_, b) => fn(b).map(x => ({ ...x, s: x.s + b * 16 }))).flat();
const golpes = (r, pasos) => pasos.map(s => n(s, r));
const L = (bars, notes) => ({ bars, notes });
const PROG = [0, 5, 2, 6]; // i VI III VII
const HAT = [0, 2, 4, 6, 8, 10, 12, 14];

export function ejemplo() {
  const pista = (loops, sonido, vol, brillo, eco, espacio) => ({ loops, sonido, vol, brillo, eco, espacio, on: true });
  return {
    nombre: 'Verano en loop', bpm: 112, tono: 9, escala: 'menor',
    pistas: {
      bateria: pista([
        L(1, [...golpes(0, [0, 7, 10]), ...golpes(1, [4, 12]), ...golpes(3, HAT)]),
        L(2, rep(2, b => [...golpes(0, b ? [0, 3, 8, 11] : [0, 6, 8]), ...golpes(1, [4, 12]), ...golpes(3, HAT), ...golpes(4, b ? [14] : [])])),
        L(4, rep(4, b => [...golpes(0, [0, 4, 8, 12]), ...golpes(1, b === 3 ? [4, 12, 13, 14, 15] : [4, 12]), ...golpes(2, [4, 12]), ...golpes(3, [0, 4, 8, 12]), ...golpes(4, [2, 6, 10, 14])])),
      ], 'Pop', 0.85, 1, 0, 0.08),
      percusion: pista([
        L(1, [...golpes(0, HAT), ...golpes(3, [0, 3, 6, 10, 12])]),
        L(2, rep(2, b => [...golpes(0, [...Array(16).keys()]), ...golpes(2, [2, 10, 11]), ...golpes(1, b ? [6, 7, 14] : [6, 14])])),
      ], 'Latina', 0.6, 0.9, 0.05, 0.2),
      bajo: pista([
        L(4, rep(4, b => [n(0, PROG[b], 14)])),
        L(4, rep(4, b => [n(0, PROG[b], 2), n(3, PROG[b], 2), n(6, PROG[b], 2), n(8, PROG[b], 2), n(11, PROG[b], 2), n(14, PROG[b], 2)])),
      ], 'Bajo pop', 0.85, 0.8, 0, 0),
      acordes: pista([
        L(4, rep(4, b => [n(0, PROG[b], 16)])),
        L(4, rep(4, b => [n(0, PROG[b], 2), n(3, PROG[b], 2), n(6, PROG[b], 4), n(11, PROG[b], 2), n(14, PROG[b], 2)])),
      ], 'Piano pop', 0.65, 0.85, 0.05, 0.3),
      melodia: pista([
        L(4, [n(0, 4, 3), n(3, 4, 3), n(6, 7, 2), n(8, 6, 3), n(11, 4, 4), n(16, 5, 3), n(19, 4, 3), n(22, 2, 2), n(24, 4, 7),
          n(32, 4, 3), n(35, 6, 3), n(38, 9, 2), n(40, 8, 3), n(43, 7, 4), n(48, 6, 3), n(51, 8, 3), n(54, 6, 2), n(56, 4, 3), n(59, 1, 4)]),
        L(8, [n(4, 2, 2), n(6, 3, 2), n(8, 4, 6), n(20, 2, 2), n(22, 3, 2), n(24, 2, 6), n(36, 4, 2), n(38, 6, 2), n(40, 4, 6), n(52, 3, 2), n(54, 1, 2), n(56, 1, 6),
          n(68, 4, 2), n(70, 6, 2), n(72, 7, 6), n(84, 7, 2), n(86, 5, 2), n(88, 4, 6), n(100, 6, 2), n(102, 4, 2), n(104, 2, 6), n(112, 3, 4), n(116, 4, 4), n(120, 6, 8)]),
      ], 'Pluck', 0.75, 0.85, 0.3, 0.3),
      coro: pista([
        L(4, [n(0, 9, 14), n(16, 9, 14), n(32, 11, 14), n(48, 10, 14)]),
      ], 'Cuerdas', 0.45, 0.8, 0.25, 0.5),
    },
    partes: [
      { nombre: 'Intro', bars: 4, clips: { bateria: null, percusion: 0, bajo: null, acordes: 0, melodia: null, coro: null } },
      { nombre: 'Verso', bars: 8, clips: { bateria: 0, percusion: 0, bajo: 0, acordes: 0, melodia: 1, coro: null } },
      { nombre: 'Estribillo', bars: 8, clips: { bateria: 2, percusion: 1, bajo: 1, acordes: 1, melodia: 0, coro: 0 } },
      { nombre: 'Final', bars: 4, clips: { bateria: null, percusion: null, bajo: 0, acordes: 0, melodia: null, coro: 0 } },
    ],
  };
}
