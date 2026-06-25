import { MapContainer, TileLayer, Marker, Popup, Polygon, useMapEvent } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const COLORI_STATO = {
  disponibile: "#16a34a",
  prenotato: "#f59e0b",
  in_uso: "#1d4ed8",
  manutenzione: "#dc2626",
};

const ETICHETTE_STATO = {
  disponibile: "Disponibile",
  prenotato: "Prenotato",
  in_uso: "In uso",
  manutenzione: "In manutenzione",
};

const ICONE_TIPOLOGIA = { bici: "🚲", monopattino: "🛴", scooter: "🛵", auto: "🚗" };

function iconaMezzo(mezzo) {
  const colore = COLORI_STATO[mezzo.stato] || "#888";
  const emoji = ICONE_TIPOLOGIA[mezzo.tipologia] || "❓";
  const lucchetto = mezzo.statoBlocco
    ? `<div style="
        position: absolute; top: -4px; right: -4px;
        width: 16px; height: 16px; border-radius: 8px;
        background: #1f2430; border: 2px solid white;
        display: flex; align-items: center; justify-content: center;
        font-size: 9px;
      ">🔒</div>`
    : "";
  return L.divIcon({
    className: "icona-mezzo-mappa",
    html: `<div style="position: relative; width: 32px; height: 32px;">
      <div style="
        width: 32px; height: 32px; border-radius: 16px;
        background: ${colore}; border: 2px solid white;
        display: flex; align-items: center; justify-content: center;
        font-size: 16px; box-shadow: 0 1px 4px rgba(0,0,0,0.4);
      ">${emoji}</div>
      ${lucchetto}
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

const iconaVertice = L.divIcon({
  className: "icona-vertice-disegno",
  html: `<div style="
    width: 14px; height: 14px; border-radius: 7px;
    background: #2563eb; border: 2px solid white;
    box-shadow: 0 1px 3px rgba(0,0,0,0.5);
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

/** Intercetta i click sulla mappa (sfondo) quando e' attiva la modalita' disegno. */
function GestoreClickMappa({ attivo, onClick }) {
  useMapEvent("click", (e) => {
    if (attivo) onClick(e.latlng);
  });
  return null;
}

/**
 * OS-01 MonitoraFlotta: per ogni mezzo mostra posizione, tipologia e stato.
 * OS-06 GestisciZoneNoFineCorsa: mostra le zone esistenti come poligoni e
 * permette di disegnarne una nuova punto per punto, come la ricerca per
 * area di immobiliare.it.
 */
export default function Mappa({
  mezzi = [],
  zoneNoFineCorsa = [],
  centro,
  disegnoAttivo = false,
  puntiDisegno = [],
  onClickMappaVuota,
  onEliminaZona,
}) {
  const centroEffettivo = centro || (mezzi[0]
    ? [mezzi[0].latitudine, mezzi[0].longitudine]
    : [41.1171, 16.8719]);

  return (
    <MapContainer center={centroEffettivo} zoom={13} style={{ height: 480, borderRadius: 8 }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {onClickMappaVuota && <GestoreClickMappa attivo={disegnoAttivo} onClick={onClickMappaVuota} />}
      {zoneNoFineCorsa.map((z) => (
        <Polygon
          key={z.idZona}
          positions={z.punti.map((p) => [p.lat, p.lon])}
          pathOptions={{ color: "#dc2626", weight: 2, fillColor: "#dc2626", fillOpacity: 0.35 }}
          eventHandlers={!disegnoAttivo && onEliminaZona ? { click: () => onEliminaZona(z.idZona) } : undefined}
        />
      ))}
      {puntiDisegno.length > 0 && (
        <Polygon
          positions={puntiDisegno.map((p) => [p.lat, p.lon])}
          pathOptions={{ color: "#2563eb", weight: 2, fillColor: "#2563eb", fillOpacity: 0.2, dashArray: "6 4" }}
        />
      )}
      {puntiDisegno.map((p, i) => (
        <Marker key={`punto-${i}`} position={[p.lat, p.lon]} icon={iconaVertice} />
      ))}
      {mezzi.map((m) => (
        <Marker key={m.idMezzo} position={[m.latitudine, m.longitudine]} icon={iconaMezzo(m)}>
          <Popup>
            <b>{ICONE_TIPOLOGIA[m.tipologia] || ""} {m.tipologia.charAt(0).toUpperCase() + m.tipologia.slice(1)}</b>
            <br />
            Stato: {ETICHETTE_STATO[m.stato] || m.stato}
            <br />
            Carica: {m.livelloCaricaResidua}%
            {m.statoBlocco && <><br />🔒 Bloccato</>}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
