import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { api } from "../api";

/**
 * Punto di estensione UT-10 (ApplicaPromozione) del caso d'uso TerminaCorsa
 * (UT-05): l'Utente puo' inserire un codice promozionale per scontare
 * l'importo mostrato prima di pagare. Gestisce i due scenari alternativi:
 * codice non trovato (UT-10.1) e codice trovato ma non valido.
 */
export default function ApplicaPromozione({ importoBase, onApplicato }) {
  const [codice, setCodice] = useState("");
  const [errore, setErrore] = useState("");
  const [applicata, setApplicata] = useState(false);
  const [caricamento, setCaricamento] = useState(false);

  async function applica() {
    if (!codice.trim()) return;
    setErrore("");
    setCaricamento(true);
    try {
      const risposta = await api.applicaPromozione(importoBase, codice.trim());
      setApplicata(true);
      onApplicato(risposta.totale);
    } catch (e) {
      setErrore(e.message);
    } finally {
      setCaricamento(false);
    }
  }

  if (applicata) {
    return (
      <View style={stili.righeApplicata}>
        <Text style={stili.testoApplicata}>✓ Codice "{codice.trim()}" applicato</Text>
      </View>
    );
  }

  return (
    <View>
      <View style={stili.riga}>
        <TextInput
          style={stili.input}
          placeholder="Hai un codice promozionale?"
          value={codice}
          onChangeText={setCodice}
          autoCapitalize="characters"
        />
        <TouchableOpacity style={stili.bottoneApplica} onPress={applica} disabled={caricamento}>
          <Text style={stili.testoBottoneApplica}>Applica</Text>
        </TouchableOpacity>
      </View>
      {!!errore && <Text style={stili.errore}>{errore}</Text>}
    </View>
  );
}

const stili = StyleSheet.create({
  riga: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  bottoneApplica: {
    backgroundColor: "#1565c0",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  testoBottoneApplica: { color: "white", fontWeight: "700", fontSize: 13 },
  errore: { color: "#c62828", fontSize: 12, marginTop: 6 },
  righeApplicata: {
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  testoApplicata: { color: "#2e7d32", fontWeight: "700", fontSize: 13 },
});
