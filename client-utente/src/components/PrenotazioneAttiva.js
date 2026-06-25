import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { ICONE_TIPOLOGIA } from "../iconeMezzi";
import { formattaTempo } from "../tempo";

export default function PrenotazioneAttiva({ mezzo, secondiRimanenti, secondiTotali, onAnnulla, onAvviaCorsa }) {
  const inScadenza = secondiRimanenti <= 5 * 60;
  const coloreTimer = inScadenza ? "#c62828" : "#ef6c00";
  const progresso = secondiTotali > 0 ? Math.max(0, Math.min(1, secondiRimanenti / secondiTotali)) : 0;

  return (
    <View style={stili.card}>
      <View style={stili.riga}>
        <View style={stili.intestazione}>
          <Text style={stili.icona}>{ICONE_TIPOLOGIA[mezzo?.tipologia] || "🛴"}</Text>
          <View>
            <Text style={stili.titolo}>Prenotazione attiva</Text>
            <Text style={stili.sottotitolo}>
              {mezzo ? mezzo.tipologia.charAt(0).toUpperCase() + mezzo.tipologia.slice(1) : ""} - gratuita
            </Text>
          </View>
        </View>
        <Text style={[stili.timer, { color: coloreTimer }]}>{formattaTempo(secondiRimanenti)}</Text>
      </View>

      <View style={stili.barraSfondo}>
        <View style={[stili.barraProgresso, { width: `${progresso * 100}%`, backgroundColor: coloreTimer }]} />
      </View>

      <View style={stili.righeBottoni}>
        <TouchableOpacity style={stili.bottoneContorno} onPress={onAnnulla}>
          <Text style={stili.testoBottoneContorno}>Annulla</Text>
        </TouchableOpacity>
        <TouchableOpacity style={stili.bottonePieno} onPress={onAvviaCorsa}>
          <Text style={stili.testoBottonePieno}>Avvia corsa</Text>
        </TouchableOpacity>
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
  timer: { fontSize: 24, fontWeight: "800", fontVariant: ["tabular-nums"] },
  barraSfondo: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 3,
    marginTop: 12,
    overflow: "hidden",
  },
  barraProgresso: { height: "100%", borderRadius: 3 },
  righeBottoni: { flexDirection: "row", gap: 10, marginTop: 14 },
  bottoneContorno: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#c62828",
    borderRadius: 22,
    paddingVertical: 11,
    alignItems: "center",
  },
  testoBottoneContorno: { color: "#c62828", fontWeight: "700", fontSize: 14 },
  bottonePieno: {
    flex: 1,
    backgroundColor: "#2e7d32",
    borderRadius: 22,
    paddingVertical: 11,
    alignItems: "center",
  },
  testoBottonePieno: { color: "white", fontWeight: "700", fontSize: 14 },
});
