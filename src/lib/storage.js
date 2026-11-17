// Persistencia en localStorage. Mismas claves y formato JSON que la versión original ('estudio:' + clave).
export const store = {
  get(k, d) {
    try { const v = localStorage.getItem('estudio:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('estudio:' + k, JSON.stringify(v)); } catch (e) {}
  },
};
