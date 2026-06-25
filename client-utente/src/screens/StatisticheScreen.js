import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Modal, StyleSheet } from "react-native";
import { stili } from "../styles";
import { api } from "../api";
import Medaglia from "../components/Medaglia";

const CATEGORIE = [
  { chiave: "corse", titolo: "Corse effettuate" },
  { chiave: "km", titolo: "Distanza percorsa" },
  { chiave: "tempo", titolo: "Tempo di utilizzo" },
  { chiave: "varieta", titolo: "Varieta'" },
];

function formattaValore(categoria, valore) {
  if (categoria === "tempo") {
    const ore = Math.floor(valore / 3600);
    const minuti = Math.floor((valore % 3600) / 60);
    return ore > 0 ? `${ore}h ${minuti}m` : `${minuti} min`;
  }
  if (categoria === "km") return `${valore} km`;
  if (categoria === "varieta") return `${valore} / 4 tipi di mezzo`;
  return `${valore} corse`;
}

function CardBadge({ badge, onPress }) {
  return (
    <TouchableOpacity style={cardStili.voce} onPress={() => onPress(badge)}>
      <Medaglia livello={badge.livello} emoji={badge.iconaUrl} sbloccato={badge.sbloccato} dimensione={64} />
      <Text style={[cardStili.nome, !badge.sbloccato && cardStili.nomeBloccato]} numberOfLines={2}>
        {badge.nome}
      </Text>
    </TouchableOpacity>
  );
}

function ModaleBadge({ badge, onChiudi }) {
  if (!badge) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onChiudi}>
      <View style={modaleStili.sfondo}>
        <View style={modaleStili.card}>
          <Medaglia livello={badge.livello} emoji={badge.iconaUrl} sbloccato={badge.sbloccato} dimensione={96} />
          <Text style={modaleStili.nome}>{badge.nome}</Text>
          <View style={[modaleStili.pillStato, badge.sbloccato ? modaleStili.pillSbloccato : modaleStili.pillBloccato]}>
            <Text style={[modaleStili.testoPill, badge.sbloccato ? modaleStili.testoPillSbloccato : modaleStili.testoPillBloccato]}>
              {badge.sbloccato ? "Ottenuto" : "Da ottenere"}
            </Text>
          </View>
          <Text style={modaleStili.descrizione}>{badge.descrizione}</Text>
          {!badge.sbloccato && (
            <Text style={modaleStili.progresso}>
              Progresso: {formattaValore(badge.categoria, badge.valoreAttuale)} /{" "}
              {formattaValore(badge.categoria, badge.soglia)}
            </Text>
          )}
          <TouchableOpacity style={modaleStili.bottone} onPress={onChiudi}>
            <Text style={modaleStili.testoBottone}>Chiudi</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function StatisticheScreen({ utente }) {
  const [dati, setDati] = useState(null);
  const [badgeSelezionato, setBadgeSelezionato] = useState(null);

  useEffect(() => {
    api.statistiche(utente.idUtente).then(setDati);
  }, [utente.idUtente]);

  if (!dati) {
    return (
      <View style={stili.schermo}>
        <Text style={[stili.titolo, stili.contenuto]}>Caricamento...</Text>
      </View>
    );
  }

  const { statistica, badge } = dati;
  const numeroSbloccati = badge.filter((b) => b.sbloccato).length;

  return (
    <View style={stili.schermo}>
      <ScrollView contentContainerStyle={stili.contenuto}>
        <Text style={stili.titolo}>🌱 Le tue statistiche green</Text>

        <View style={cardStili.rigaStatistiche}>
          <View style={cardStili.statistica}>
            <Text style={cardStili.statisticaValore}>{statistica.kmPercorsi}</Text>
            <Text style={cardStili.statisticaEtichetta}>km percorsi</Text>
          </View>
          <View style={cardStili.statistica}>
            <Text style={cardStili.statisticaValore}>{statistica.numeroCorse}</Text>
            <Text style={cardStili.statisticaEtichetta}>corse</Text>
          </View>
          <View style={cardStili.statistica}>
            <Text style={cardStili.statisticaValore}>{statistica.Co2Risparmiata.toFixed(1)}</Text>
            <Text style={cardStili.statisticaEtichetta}>kg di CO2</Text>
          </View>
        </View>

        <View style={cardStili.rigaTraguardo}>
          <Text style={cardStili.testoTraguardo}>
            🏅 {numeroSbloccati} / {badge.length} badge ottenuti
          </Text>
        </View>

        {CATEGORIE.map((cat) => {
          const badgeCategoria = badge.filter((b) => b.categoria === cat.chiave);
          if (badgeCategoria.length === 0) return null;
          return (
            <View key={cat.chiave} style={{ marginTop: 18 }}>
              <Text style={stili.sottotitolo}>{cat.titolo}</Text>
              <View style={cardStili.rigaBadge}>
                {badgeCategoria.map((b) => (
                  <CardBadge key={b.idBadge} badge={b} onPress={setBadgeSelezionato} />
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <ModaleBadge badge={badgeSelezionato} onChiudi={() => setBadgeSelezionato(null)} />
    </View>
  );
}

const cardStili = StyleSheet.create({
  rigaStatistiche: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 18,
    paddingVertical: 16,
    marginTop: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statistica: { flex: 1, alignItems: "center" },
  statisticaValore: { fontSize: 20, fontWeight: "800", color: "#2e7d32" },
  statisticaEtichetta: { fontSize: 11, color: "#888", marginTop: 2 },
  rigaTraguardo: {
    backgroundColor: "#fff8e1",
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 12,
  },
  testoTraguardo: { fontSize: 13, fontWeight: "700", color: "#a07800" },
  rigaBadge: { flexDirection: "row", flexWrap: "wrap", marginTop: 10, gap: 6 },
  voce: { width: "24%", alignItems: "center", marginBottom: 12 },
  nome: { fontSize: 11, color: "#333", fontWeight: "600", textAlign: "center", marginTop: 6 },
  nomeBloccato: { color: "#aaa" },
});

const modaleStili = StyleSheet.create({
  sfondo: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  card: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    width: "82%",
  },
  nome: { fontSize: 19, fontWeight: "700", color: "#212121", marginTop: 14 },
  pillStato: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8 },
  pillSbloccato: { backgroundColor: "#e8f5e9" },
  pillBloccato: { backgroundColor: "#f0f0f0" },
  testoPill: { fontSize: 12, fontWeight: "700" },
  testoPillSbloccato: { color: "#2e7d32" },
  testoPillBloccato: { color: "#888" },
  descrizione: { fontSize: 14, color: "#555", textAlign: "center", marginTop: 14, lineHeight: 20 },
  progresso: { fontSize: 13, color: "#1565c0", fontWeight: "700", marginTop: 10 },
  bottone: {
    backgroundColor: "#2e7d32",
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginTop: 18,
  },
  testoBottone: { color: "white", fontWeight: "700", fontSize: 14 },
});
