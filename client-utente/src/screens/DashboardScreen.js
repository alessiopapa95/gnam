import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { stili } from "../styles";

const SEZIONI = [
  { chiave: "esplora", etichetta: "Esplora", icona: "🛴", sfondo: "#e8f5e9", colore: "#2e7d32" },
  { chiave: "storico", etichetta: "Storico", icona: "🧾", sfondo: "#e3f2fd", colore: "#1565c0" },
  { chiave: "tariffe", etichetta: "Tariffe", icona: "💶", sfondo: "#fff8e1", colore: "#a07800" },
  { chiave: "statistiche", etichetta: "Green", icona: "🌱", sfondo: "#e0f2f1", colore: "#00796b" },
  { chiave: "assistenza", etichetta: "Assistenza", icona: "❓", sfondo: "#f3e5f5", colore: "#7b1fa2" },
];

export default function DashboardScreen({ utente, onNaviga }) {
  return (
    <ScrollView style={stili.schermo} contentContainerStyle={[stili.contenuto, dashStili.contenuto]}>
      <Text style={dashStili.saluto}>Ciao, {utente.nome.split(" ")[0]} 👋</Text>
      <Text style={dashStili.benvenuto}>Benvenuto su{"\n"}GNAM</Text>

      <View style={dashStili.elenco}>
        {SEZIONI.map((s) => (
          <TouchableOpacity
            key={s.chiave}
            style={[dashStili.riquadro, { backgroundColor: s.sfondo }]}
            onPress={() => onNaviga(s.chiave)}
          >
            <Text style={dashStili.icona}>{s.icona}</Text>
            <Text style={[dashStili.etichetta, { color: s.colore }]}>{s.etichetta}</Text>
            <Text style={[dashStili.freccia, { color: s.colore }]}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const dashStili = StyleSheet.create({
  contenuto: { paddingTop: 24 },
  saluto: { fontSize: 14, color: "#888", textAlign: "center", fontWeight: "600" },
  benvenuto: {
    fontSize: 32,
    fontWeight: "800",
    color: "#212121",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
    lineHeight: 38,
  },
  elenco: { gap: 12 },
  riquadro: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 22,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  icona: { fontSize: 26, marginRight: 14 },
  etichetta: { fontSize: 16, fontWeight: "700", flex: 1 },
  freccia: { fontSize: 22, opacity: 0.6 },
});
