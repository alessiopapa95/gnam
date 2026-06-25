import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, RefreshControl, StyleSheet } from "react-native";
import { stili } from "../styles";
import { api } from "../api";
import { formattaDurata } from "../tempo";
import { ICONE_TIPOLOGIA } from "../iconeMezzi";

function formattaData(dataIso) {
  const data = new Date(dataIso);
  const oggi = new Date();
  const giorno = data.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const ora = data.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  const isOggi = data.toDateString() === oggi.toDateString();
  return isOggi ? `Oggi, ${ora}` : `${giorno}, ${ora}`;
}

function CorsaCard({ item }) {
  return (
    <View style={cardStili.card}>
      <View style={cardStili.cerchioIcona}>
        <Text style={cardStili.icona}>{ICONE_TIPOLOGIA[item.tipologia] || "🛴"}</Text>
      </View>

      <View style={cardStili.dettagli}>
        <View style={cardStili.rigaSuperiore}>
          <Text style={cardStili.tipologia}>
            {item.tipologia.charAt(0).toUpperCase() + item.tipologia.slice(1)}
          </Text>
          <Text style={cardStili.costo}>€ {item.costoTotale ?? "-"}</Text>
        </View>
        <Text style={cardStili.data}>{formattaData(item.orarioInizio)}</Text>

        <View style={cardStili.separatore} />

        <View style={cardStili.rigaInferiore}>
          <View style={cardStili.statoMini}>
            <Text style={cardStili.statoMiniIcona}>⏱</Text>
            <Text style={cardStili.statoMiniTesto}>{formattaDurata(item.durata)}</Text>
          </View>
          <View style={cardStili.statoMini}>
            <Text style={cardStili.statoMiniIcona}>📍</Text>
            <Text style={cardStili.statoMiniTesto}>{item.distanzaPercorsa} km</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function StoricoScreen({ utente }) {
  const [corse, setCorse] = useState([]);
  const [caricamento, setCaricamento] = useState(false);

  const carica = useCallback(async () => {
    setCaricamento(true);
    try {
      const dati = await api.storicoCorse(utente.idUtente);
      setCorse(dati);
    } finally {
      setCaricamento(false);
    }
  }, [utente.idUtente]);

  useEffect(() => {
    carica();
  }, [carica]);

  return (
    <View style={stili.schermo}>
      <FlatList
        data={corse}
        keyExtractor={(c) => String(c.idCorsa)}
        contentContainerStyle={stili.contenuto}
        refreshControl={<RefreshControl refreshing={caricamento} onRefresh={carica} />}
        ListHeaderComponent={<Text style={stili.titolo}>Storico corse</Text>}
        renderItem={({ item }) => <CorsaCard item={item} />}
        ListEmptyComponent={<Text style={stili.testo}>Nessuna corsa effettuata.</Text>}
      />
    </View>
  );
}

const cardStili = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eef0f2",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cerchioIcona: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#e8f5e9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  icona: { fontSize: 26 },
  dettagli: { flex: 1 },
  rigaSuperiore: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  tipologia: { fontSize: 15, fontWeight: "700", color: "#212121" },
  costo: { fontSize: 15, fontWeight: "800", color: "#2e7d32" },
  data: { fontSize: 12, color: "#999", marginTop: 1 },
  separatore: { height: 1, backgroundColor: "#f0f0f0", marginVertical: 8 },
  rigaInferiore: { flexDirection: "row", gap: 16 },
  statoMini: { flexDirection: "row", alignItems: "center", gap: 4 },
  statoMiniIcona: { fontSize: 12 },
  statoMiniTesto: { fontSize: 12, color: "#666", fontWeight: "600" },
});
