export const COLORI_STATO = {
  disponibile: "#2e7d32",
  prenotato: "#f9a825",
  in_uso: "#1565c0",
  manutenzione: "#c62828",
};

export const ICONE_TIPOLOGIA = {
  bici: "🚲",
  monopattino: "🛴",
  scooter: "🛵",
  auto: "🚗",
};

// Autonomia stimata (km) a piena carica, per tipologia di mezzo.
export const KM_MASSIMI_TIPOLOGIA = {
  bici: 40,
  monopattino: 25,
  scooter: 60,
  auto: 150,
};

export function stimaKmResidui(tipologia, livelloCaricaResidua) {
  const massimo = KM_MASSIMI_TIPOLOGIA[tipologia] ?? 30;
  return Math.round((massimo * livelloCaricaResidua) / 100);
}
