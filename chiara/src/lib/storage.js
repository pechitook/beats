// Persistencia en localStorage. Claves propias, separadas de las de Roma ('chiara:' + clave).
export const store = {
  get(k, d) {
    try { const v = localStorage.getItem('chiara:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('chiara:' + k, JSON.stringify(v)); } catch (e) {}
  },
};
