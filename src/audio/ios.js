// Audio en iPhone y iPad. Ahí el sonido de una página cuenta como "de ambiente": en modo silencio no se oye nada,
// aunque el estudio siga andando. Hay que pedir que cuente como reproducción, y volver a arrancar el audio
// cuando el sistema lo pausa (pantalla bloqueada, otra app, una llamada).
const esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
let mudo = null;

// Llamar antes de crear el AudioContext. Con micrófono hace falta 'play-and-record': 'playback' no deja grabar.
export function sesionDeAudio(tipo = 'playback') {
  if (navigator.audioSession) { try { navigator.audioSession.type = tipo; } catch (e) {} return; }
  if (!esIOS || mudo) return;
  // iOS viejo, sin audioSession: un <audio> en silencio y en loop consigue lo mismo.
  const n = 8000, v = new DataView(new ArrayBuffer(44 + n));
  const txt = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
  txt(0, 'RIFF'); v.setUint32(4, 36 + n, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); txt(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  mudo = new Audio(URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })));
  mudo.loop = true; mudo.setAttribute('playsinline', '');
}

// iOS solo deja arrancar el audio al terminar un toque: en cada uno se revisa que siga andando.
export function mantenerDespierto(getCtx) {
  const revisar = () => {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (mudo && mudo.paused) mudo.play().catch(() => {});
  };
  ['touchend', 'click', 'keydown'].forEach(e => document.addEventListener(e, revisar, { passive: true }));
}
