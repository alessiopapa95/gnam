export function formattaTempo(secondiTotali) {
  const secondi = Math.max(0, Math.floor(secondiTotali));
  const minuti = Math.floor(secondi / 60);
  const resto = secondi % 60;
  return `${String(minuti).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

// Formato mm:ss senza zero iniziale sui minuti (es. "7:32"), usato per
// mostrare la durata di una corsa conclusa (storico, riepilogo).
export function formattaDurata(secondiTotali) {
  const secondi = Math.max(0, Math.floor(secondiTotali || 0));
  const minuti = Math.floor(secondi / 60);
  const resto = secondi % 60;
  return `${minuti}:${String(resto).padStart(2, "0")}`;
}
