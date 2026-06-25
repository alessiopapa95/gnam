import { MapContainer, TileLayer, Rectangle, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function coloreIntensita(numeroCorse, massimo) {
  if (massimo === 0) return "#9e9e9e";
  const intensita = numeroCorse / massimo;
  if (intensita > 0.66) return "#6a1b9a";
  if (intensita > 0.33) return "#ab47bc";
  if (intensita > 0) return "#ce93d8";
  return "#e0e0e0";
}

export default function Mappa({ zone = [] }) {
  const massimo = Math.max(...zone.map((z) => z.numeroCorse), 1);
  const centro = zone[0]
    ? [(zone[0].latMin + zone[0].latMax) / 2, (zone[0].lonMin + zone[0].lonMax) / 2]
    : [41.1171, 16.8719];

  return (
    <MapContainer center={centro} zoom={12} style={{ height: 380, borderRadius: 8 }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {zone.map((z) => (
        <Rectangle
          key={z.idZona}
          bounds={[[z.latMin, z.lonMin], [z.latMax, z.lonMax]]}
          pathOptions={{ color: coloreIntensita(z.numeroCorse, massimo), fillOpacity: 0.45, weight: 2 }}
        >
          <Tooltip sticky>{z.nome}: {z.numeroCorse} corse</Tooltip>
        </Rectangle>
      ))}
    </MapContainer>
  );
}
