import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { COLORI_STATO, ICONE_TIPOLOGIA, stimaKmResidui } from "../iconeMezzi";
import BatteriaIndicatore from "./BatteriaIndicatore";

const ETICHETTE_STATO = {
  disponibile: "Disponibile",
  prenotato: "Prenotato",
  in_uso: "In uso",
  manutenzione: "In manutenzione",
};

export default function PannelloMezzo({
  mezzo,
  onClose,
  onPrenota,
  onAvviaCorsa,
  onSegnalaGuasto,
  prenotazioneBloccata,
}) {
  const colore = COLORI_STATO[mezzo.stato] || "#888";
  const kmStimati = stimaKmResidui(mezzo.tipologia, mezzo.livelloCaricaResidua);

  return (
    <View style={stili.card}>
      <TouchableOpacity style={stili.bottoneChiudi} onPress={onClose}>
        <Text style={stili.testoChiudi}>✕</Text>
      </TouchableOpacity>

      <View style={[stili.cerchioIcona, { backgroundColor: colore }]}>
        <Text style={stili.icona}>{ICONE_TIPOLOGIA[mezzo.tipologia] || "❓"}</Text>
      </View>

      <Text style={stili.titolo}>
        {mezzo.tipologia.charAt(0).toUpperCase() + mezzo.tipologia.slice(1)}
      </Text>

      <View style={[stili.pillStato, { backgroundColor: `${colore}22` }]}>
        <View style={[stili.puntinoStato, { backgroundColor: colore }]} />
        <Text style={[stili.testoPillStato, { color: colore }]}>
          {ETICHETTE_STATO[mezzo.stato] || mezzo.stato}
        </Text>
      </View>

      <View style={stili.centrato}>
        <BatteriaIndicatore percentuale={mezzo.livelloCaricaResidua} kmStimati={kmStimati} />
      </View>

      <Text style={stili.posizione}>
        📍 {mezzo.latitudine.toFixed(4)}, {mezzo.longitudine.toFixed(4)}
      </Text>

      {prenotazioneBloccata && (
        <Text style={stili.avviso}>Hai gia' una prenotazione attiva su un altro mezzo</Text>
      )}

      <View style={stili.righeBottoni}>
        <TouchableOpacity
          style={[stili.bottoneContorno, prenotazioneBloccata && stili.bottoneDisabilitato]}
          onPress={onPrenota}
          disabled={prenotazioneBloccata}
        >
          <Text style={[stili.testoBottoneContorno, prenotazioneBloccata && stili.testoDisabilitato]}>
            Prenota
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={stili.bottonePieno} onPress={onAvviaCorsa}>
          <Text style={stili.testoBottonePieno}>Avvia corsa</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={stili.linkSegnalazione} onPress={onSegnalaGuasto}>
        <Text style={stili.testoLinkSegnalazione}>🔧 Segnala un guasto</Text>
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
  bottoneChiudi: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  testoChiudi: { fontSize: 14, color: "#888" },
  cerchioIcona: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  icona: { fontSize: 38 },
  titolo: { fontSize: 19, fontWeight: "700", color: "#212121", marginTop: 12 },
  pillStato: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 8,
  },
  puntinoStato: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  testoPillStato: { fontSize: 12, fontWeight: "700" },
  centrato: { alignItems: "center" },
  posizione: { fontSize: 12, color: "#999", marginTop: 10 },
  righeBottoni: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
    width: "100%",
  },
  bottoneContorno: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#1565c0",
    borderRadius: 26,
    paddingVertical: 14,
    alignItems: "center",
  },
  testoBottoneContorno: { color: "#1565c0", fontWeight: "700", fontSize: 15 },
  bottoneDisabilitato: { borderColor: "#ccc" },
  testoDisabilitato: { color: "#aaa" },
  avviso: { fontSize: 12, color: "#c62828", marginTop: 10, textAlign: "center" },
  bottonePieno: {
    flex: 1,
    backgroundColor: "#2e7d32",
    borderRadius: 26,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#2e7d32",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  testoBottonePieno: { color: "white", fontWeight: "700", fontSize: 15 },
  linkSegnalazione: { marginTop: 14, padding: 4 },
  testoLinkSegnalazione: { color: "#888", fontSize: 13, fontWeight: "600" },
});
