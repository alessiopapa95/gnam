import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import MapView, { Marker, Polygon } from "react-native-maps";
import { COLORI_STATO, ICONE_TIPOLOGIA } from "../iconeMezzi";

function poligonoZona(zona) {
  return zona.punti.map((p) => ({ latitude: p.lat, longitude: p.lon }));
}

function IconaUtente() {
  return (
    <View style={stili.contenitoreUtente}>
      <View style={stili.aura} />
      <View style={[stili.cono, { transform: [{ rotate: "30deg" }] }]} />
      <View style={stili.puntoUtente} />
    </View>
  );
}

function Mappa({ latCentro, lonCentro, mezzi = [], onMezzoPress, zoneNoFineCorsa = [] }) {
  // I marker custom hanno bisogno di un render "tracciato" per essere
  // catturati correttamente dal motore nativo: si parte con
  // tracksViewChanges=true e si disattiva dopo un istante per evitare lo
  // sfarfallio (re-snapshot continuo) una volta che le icone sono visibili.
  const [tracciaModifiche, setTracciaModifiche] = useState(true);

  useEffect(() => {
    setTracciaModifiche(true);
    const timer = setTimeout(() => setTracciaModifiche(false), 1000);
    return () => clearTimeout(timer);
  }, [mezzi]);

  return (
    <MapView
      style={stili.mappa}
      initialRegion={{
        latitude: latCentro,
        longitude: lonCentro,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }}
    >
      {zoneNoFineCorsa.map((zona) => (
        <Polygon
          key={zona.idZona}
          coordinates={poligonoZona(zona)}
          fillColor="rgba(198,40,40,0.35)"
          strokeColor="rgba(198,40,40,0.8)"
          strokeWidth={2}
        />
      ))}

      <Marker
        coordinate={{ latitude: latCentro, longitude: lonCentro }}
        anchor={{ x: 0.5, y: 0.5 }}
        tracksViewChanges={tracciaModifiche}
        zIndex={1}
      >
        <IconaUtente />
      </Marker>

      {mezzi.map((m) => (
        <Marker
          key={m.idMezzo}
          coordinate={{ latitude: m.latitudine, longitude: m.longitudine }}
          anchor={{ x: 0.5, y: 0.5 }}
          tracksViewChanges={tracciaModifiche}
          onPress={() => onMezzoPress && onMezzoPress(m)}
        >
          <View style={[stili.badge, { backgroundColor: COLORI_STATO[m.stato] || "#888" }]}>
            <Text style={stili.icona}>{ICONE_TIPOLOGIA[m.tipologia] || "❓"}</Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}

export default React.memo(Mappa);

const stili = StyleSheet.create({
  mappa: { flex: 1, width: "100%" },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "white",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  icona: { fontSize: 16 },
  contenitoreUtente: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  aura: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(26,115,232,0.18)",
  },
  cono: {
    position: "absolute",
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 26,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "rgba(26,115,232,0.45)",
    top: -4,
  },
  puntoUtente: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#1a73e8",
    borderWidth: 3,
    borderColor: "white",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
});
