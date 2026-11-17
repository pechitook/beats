// ---------- Datos musicales (todo en Do mayor / La menor, así nada desafina) ----------
export const Am = [57, 60, 64, 69], F = [53, 57, 60, 65], C = [55, 60, 64, 67], G = [55, 59, 62, 67], Dm = [57, 62, 65, 69];
// Patrones por defecto (reggaetón / dembow). [paso, intervalo] para el bajo.
export const DEMBOW = { kick: [0, 4, 8, 12], snare: [3, 6, 11, 14], snd: 'snare' };
export const BASS_DEF = [[0, 0], [3, 0], [8, 0], [11, 0]];
// Modificadores de capas. Los pasos son de un compás de 16 (en cumbia, de la grilla de melodía).
export const VARIANTS = {
  ritmo: [{ name: 'normal' }, { name: 'simple', drums: { kick: [0, 8], snare: [4, 12] } }, { name: 'con redoble', roll: true }, { name: 'sin bombo', noKick: true }],
  guitarra: [{ name: 'normal' }, { name: 'lento', steps: [0, 8], len: 7 }, { name: 'picadito', arp: true }, { name: 'chucu', steps: [2, 6, 10, 14], len: 0.8 }],
  bajo: [{ name: 'normal' }, { name: 'largo', pat: [[0, 0]], len: 14 }, { name: 'saltarín', pat: [[0, 0], [2, 12], [4, 0], [6, 12], [8, 0], [10, 12], [12, 0], [14, 12]], len: 1.6 }],
  palmas: [{ name: 'clap', steps: [4, 12] }, { name: 'clap-clap', steps: [4, 5, 12, 13] }, { name: 'cada tiempo', steps: [0, 4, 8, 12] }, { name: 'redoble', steps: [4, 12, 13, 14, 15] }, { name: 'contratiempo', steps: [2, 6, 10, 14] }],
  maracas: [{ name: 'normal' }, { name: 'suaves', steps: [0, 2, 4, 6, 8, 10, 12, 14] }, { name: '3-3-2', steps: [0, 3, 6, 8, 11, 14] }, { name: 'a full', steps: [...Array(16).keys()] }],
};
export const VIBES = {
  playa:  { name: '🌴 playa',  bpm: 96,  chords: [Am, F, C, G], bass: [45, 41, 48, 43], gtr: [0, 3, 6, 8, 11, 14], gtrLen: 2.5 },
  fiesta: { name: '🎉 fiesta', bpm: 108, chords: [C, G, Am, F], bass: [48, 43, 45, 41], gtr: [0, 2, 3, 6, 8, 10, 11, 14], gtrLen: 1.6 },
  lento:  { name: '🌙 lento',  bpm: 82,  chords: [F, C, G, Am], bass: [41, 48, 43, 45], gtr: [0, 6, 8, 14], gtrLen: 5 },
  // Cumbia argentina, sacada de un tema de referencia (Un Poco de Ruido): ~87 bpm, cada tiempo se divide en 3+3+2
  // (güiro "chá-ka-ka"), bajo/bombo en cada tiempo con anticipación, timbales casi continuos y el "chucu" a contratiempo.
  // La grilla corre al doble (174) para que un tiempo real sean 8 pasos y el 3+3+2 caiga justo.
  cumbia: { name: '💃 cumbia', bpm: 174, showBpm: 87, chords: [Am, Dm, G, Am], bass: [45, 38, 43, 45], gtr: [4, 12], gtrLen: 1.6,
            drums: { kick: [0, 8], snare: [4, 12], snd: 'timbal' },
            perc: 'guiro', guiro: { long: [0, 8], short: [3, 6, 11, 14] }, bassPat: [[0, 0], [8, 7]], melRate: 2 },
};
export const LAYERS = [
  { id: 'ritmo', e: '🥁', name: 'ritmo', c: 'var(--red)' },
  { id: 'guitarra', e: '🎸', name: 'guitarra', c: 'var(--orange)' },
  { id: 'bajo', e: '🐘', name: 'bajo', c: 'var(--violet)' },
  { id: 'palmas', e: '👏', name: 'palmas', c: 'var(--pink)' },
  { id: 'maracas', e: '🪇', name: 'maracas', c: 'var(--green)' },
];
export const LAYER_KEYS = 'qwert';
export const INSTS = {
  marimba: '🪵 marimba', piano: '🎹 piano', synth: '🎛️ synth', organo: '⛪ órgano', campanita: '🔔 campanita',
  videojuego: '🎮 videojuego', flauta: '🪈 flauta', guitarrita: '🎸 guitarrita', burbujas: '🫧 burbujas', cumbia: '💃 piano cumbia',
};
// Pentatónica de La menor: 5 graves (Z–B) + 8 de siempre (A–K). El índice de nota va de grave a agudo.
export const PAD_NOTES = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86];
export const LOW = 5, NROWS = PAD_NOTES.length;
export const PAD_COLORS = ['#C9184A', '#D9581A', '#C99A00', '#16A34A', '#0E8FB0', '#FF4D6D', '#FF8A3D', '#FFD23F', '#3DDC84', '#2EC4E6', '#4D7CFF', '#9B5CFF', '#FF6BCB'];
export const PAD_KEYS = 'zxcvbasdfghjk';
export const FX = [
  { id: 'normal', e: '🙂', name: 'normal', d: 'sin efectos' },
  { id: 'estrella', e: '⭐', name: 'estrella', d: 'eco brillante' },
  { id: 'cueva', e: '🏔️', name: 'cueva', d: 'eco gigante' },
  { id: 'ardilla', e: '🐿️', name: 'ardilla', d: 'aguda' },
  { id: 'monstruo', e: '👹', name: 'monstruo', d: 'grave' },
  { id: 'robot', e: '🤖', name: 'robot', d: 'metálica' },
];
export const LOOP = 32;
export const FAV_EMOJIS = ['⭐', '🌈', '🦄', '🌸', '🍓', '🐬', '🌙', '🎈', '🍭', '🦋', '🌻', '🐱'];
