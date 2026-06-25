import React from "react";
import { View, Text, StyleSheet } from "react-native";

function coloreLivello(percentuale) {
  if (percentuale > 50) return "#2e7d32";
  if (percentuale > 20) return "#f9a825";
  return "#c62828";
}

export default function BatteriaIndicatore({ percentuale, kmStimati }) {
  const colore = coloreLivello(percentuale);

  return (
    <View style={stili.riga}>
      <View style={stili.corpoBatteria}>
        <View style={[stili.livello, { width: `${Math.max(percentuale, 4)}%`, backgroundColor: colore }]} />
      </View>
      <View style={stili.polo} />
      <Text style={[stili.testoPercentuale, { color: colore }]}>{percentuale}%</Text>
      <Text style={stili.testoKm}>· circa {kmStimati} km</Text>
    </View>
  );
}

const stili = StyleSheet.create({
  riga: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  corpoBatteria: {
    width: 46,
    height: 20,
    borderWidth: 2,
    borderColor: "#888",
    borderRadius: 4,
    padding: 2,
    justifyContent: "center",
  },
  livello: {
    height: "100%",
    borderRadius: 2,
  },
  polo: {
    width: 3,
    height: 8,
    backgroundColor: "#888",
    marginLeft: 1,
    borderRadius: 1,
  },
  testoPercentuale: { fontWeight: "700", fontSize: 13, marginLeft: 8 },
  testoKm: { fontSize: 12, color: "#666", marginLeft: 4 },
});
