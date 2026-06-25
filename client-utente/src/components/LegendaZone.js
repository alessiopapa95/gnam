import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function LegendaZone() {
  return (
    <View style={stili.card}>
      <View style={stili.tratto} />
      <Text style={stili.testo}>Zona vietata fine corsa</Text>
    </View>
  );
}

const stili = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tratto: {
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: "rgba(198,40,40,0.35)",
    borderWidth: 1.5,
    borderColor: "rgba(198,40,40,0.8)",
    marginRight: 6,
  },
  testo: { fontSize: 11, color: "#444", fontWeight: "600" },
});
