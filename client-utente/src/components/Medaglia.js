import React from "react";
import { View, Text, StyleSheet } from "react-native";

const COLORI = {
  bronzo: { base: "#cd7f32", chiaro: "#eab280", scuro: "#8a531c" },
  argento: { base: "#c0c6cc", chiaro: "#eef0f2", scuro: "#888f96" },
  oro: { base: "#f6c92e", chiaro: "#ffe788", scuro: "#b8910a" },
  unico: { base: "#7e57c2", chiaro: "#c2a8e8", scuro: "#5230a0" },
  bloccato: { base: "#c2c2c2", chiaro: "#e2e2e2", scuro: "#8a8a8a" },
};

export default function Medaglia({ livello, emoji, sbloccato, dimensione = 64 }) {
  const colori = sbloccato ? COLORI[livello] || COLORI.bronzo : COLORI.bloccato;
  const d = dimensione;

  return (
    <View style={[stili.contenitore, { width: d, height: d * 1.22 }]}>
      <View style={[stili.nastroSx, {
        width: d * 0.22, height: d * 0.4, backgroundColor: colori.scuro,
        top: d * 0.62, left: d * 0.18,
      }]} />
      <View style={[stili.nastroDx, {
        width: d * 0.22, height: d * 0.4, backgroundColor: colori.scuro,
        top: d * 0.62, right: d * 0.18,
      }]} />

      <View
        style={[
          stili.cerchioEsterno,
          { width: d, height: d, borderRadius: d / 2, backgroundColor: colori.scuro },
        ]}
      >
        <View
          style={[
            stili.cerchioInterno,
            {
              width: d * 0.82,
              height: d * 0.82,
              borderRadius: (d * 0.82) / 2,
              backgroundColor: colori.base,
            },
          ]}
        >
          <View
            style={[
              stili.lucentezza,
              {
                width: d * 0.26,
                height: d * 0.26,
                borderRadius: (d * 0.26) / 2,
                backgroundColor: colori.chiaro,
                top: d * 0.08,
                left: d * 0.1,
              },
            ]}
          />
          <Text style={{ fontSize: d * 0.38 }}>{sbloccato ? emoji : "🔒"}</Text>
        </View>
      </View>
    </View>
  );
}

const stili = StyleSheet.create({
  contenitore: { alignItems: "center" },
  nastroSx: { position: "absolute", transform: [{ rotate: "18deg" }], borderRadius: 3 },
  nastroDx: { position: "absolute", transform: [{ rotate: "-18deg" }], borderRadius: 3 },
  cerchioEsterno: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  cerchioInterno: { alignItems: "center", justifyContent: "center" },
  lucentezza: { position: "absolute", opacity: 0.7 },
});
