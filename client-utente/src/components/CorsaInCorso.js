import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { ICONE_TIPOLOGIA } from "../iconeMezzi";
import { formattaTempo } from "../tempo";

export default function CorsaInCorso({ mezzo, secondiTrascorsi, stato }) {
  const terminata = stato !== "in_corso";

  return (
    <View style={stili.card}>
      <View style={stili.riga}>
        <View style={stili.intestazione}>
          <Text style={stili.icona}>{ICONE_TIPOLOGIA[mezzo?.tipologia] || "🛴"}</Text>
          <View>
            <Text style={stili.titolo}>{terminata ? "Corsa terminata" : "Corsa in corso"}</Text>
            <Text style={stili.sottotitolo}>
              {mezzo ? mezzo.tipologia.charAt(0).toUpperCase() + mezzo.tipologia.slice(1) : ""}
            </Text>
          </View>
        </View>
        <Text style={[stili.timer, terminata && stili.timerTerminato]}>
          {formattaTempo(secondiTrascorsi)}
        </Text>
      </View>
    </View>
  );
}

const stili = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  riga: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  intestazione: { flexDirection: "row", alignItems: "center", gap: 10 },
  icona: { fontSize: 28 },
  titolo: { fontSize: 14, fontWeight: "700", color: "#212121" },
  sottotitolo: { fontSize: 12, color: "#777", marginTop: 1 },
  timer: { fontSize: 24, fontWeight: "800", fontVariant: ["tabular-nums"], color: "#1565c0" },
  timerTerminato: { color: "#2e7d32" },
});
