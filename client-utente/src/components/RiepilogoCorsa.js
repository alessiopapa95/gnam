import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { ICONE_TIPOLOGIA } from "../iconeMezzi";
import { formattaDurata } from "../tempo";

export default function RiepilogoCorsa({ mezzo, durataSecondi, distanzaPercorsa, costoTotale, onChiudi }) {
  return (
    <View style={stili.card}>
      <View style={[stili.cerchioIcona]}>
        <Text style={stili.icona}>✅</Text>
      </View>

      <Text style={stili.titolo}>Corsa completata</Text>
      <Text style={stili.sottotitolo}>
        {mezzo ? mezzo.tipologia.charAt(0).toUpperCase() + mezzo.tipologia.slice(1) : ""}
      </Text>

      <View style={stili.righeDati}>
        <View style={stili.datoSingolo}>
          <Text style={stili.valoreDato}>{formattaDurata(durataSecondi)}</Text>
          <Text style={stili.etichettaDato}>durata</Text>
        </View>
        <View style={stili.separatore} />
        <View style={stili.datoSingolo}>
          <Text style={stili.valoreDato}>{distanzaPercorsa ?? "-"}</Text>
          <Text style={stili.etichettaDato}>km</Text>
        </View>
        <View style={stili.separatore} />
        <View style={stili.datoSingolo}>
          <Text style={stili.valoreDato}>€ {costoTotale ?? "-"}</Text>
          <Text style={stili.etichettaDato}>pagati</Text>
        </View>
      </View>

      <TouchableOpacity style={stili.bottone} onPress={onChiudi}>
        <Text style={stili.testoBottone}>Chiudi</Text>
      </TouchableOpacity>
    </View>
  );
}

const stili = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 24,
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  cerchioIcona: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#e8f5e9",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  icona: { fontSize: 32 },
  titolo: { fontSize: 19, fontWeight: "700", color: "#212121", marginTop: 12 },
  sottotitolo: { fontSize: 13, color: "#777", marginTop: 2 },
  righeDati: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginTop: 18,
    backgroundColor: "#f5f5f5",
    borderRadius: 14,
    paddingVertical: 14,
  },
  datoSingolo: { flex: 1, alignItems: "center" },
  separatore: { width: 1, height: 32, backgroundColor: "#ddd" },
  valoreDato: { fontSize: 18, fontWeight: "800", color: "#212121" },
  etichettaDato: { fontSize: 11, color: "#888", marginTop: 2 },
  bottone: {
    backgroundColor: "#2e7d32",
    borderRadius: 26,
    paddingVertical: 14,
    alignItems: "center",
    width: "100%",
    marginTop: 18,
  },
  testoBottone: { color: "white", fontWeight: "700", fontSize: 15 },
});
