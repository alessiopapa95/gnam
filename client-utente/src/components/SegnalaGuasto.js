import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { api } from "../api";
import { ETICHETTE_GUASTO, ICONE_GUASTO } from "../iconeGuasti";

/**
 * Menu di segnalazione guasto (UT-09). Gestisce gli scenari alternativi:
 * - UT-09.1 GuastoNonSelezionato: tipologia non scelta
 * - UT-09.2 DescrizioneMancante: descrizione vuota
 * - UT-09.3 Annulla: l'Utente chiude il menu senza inviare nulla
 */
export default function SegnalaGuasto({ mezzo, onAnnulla, onInviata }) {
  const [tipologie, setTipologie] = useState([]);
  const [tipologiaScelta, setTipologiaScelta] = useState(null);
  const [descrizione, setDescrizione] = useState("");
  const [errore, setErrore] = useState("");
  const [invio, setInvio] = useState(false);
  const [inviata, setInviata] = useState(false);

  useEffect(() => {
    api.tipologieGuasto().then(setTipologie).catch(() => setTipologie([]));
  }, []);

  async function invia() {
    if (!tipologiaScelta) {
      setErrore("Scegli un guasto dalla lista prima di inviare la segnalazione");
      return;
    }
    if (!descrizione.trim()) {
      setErrore("La descrizione del problema e' obbligatoria");
      return;
    }
    setErrore("");
    setInvio(true);
    try {
      await api.inviaSegnalazione(mezzo.idMezzo, tipologiaScelta, descrizione.trim());
      setInviata(true);
    } catch (e) {
      setErrore(e.message);
    } finally {
      setInvio(false);
    }
  }

  if (inviata) {
    return (
      <View style={stili.card}>
        <Text style={stili.iconaConferma}>✅</Text>
        <Text style={stili.titoloConferma}>Segnalazione inviata</Text>
        <Text style={stili.testoConferma}>Grazie, il guasto e' stato registrato.</Text>
        <TouchableOpacity style={stili.bottonePieno} onPress={onInviata}>
          <Text style={stili.testoBottonePieno}>Chiudi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={stili.card}>
      <Text style={stili.titolo}>Segnala un guasto</Text>
      <Text style={stili.sottotitolo}>
        {mezzo.tipologia.charAt(0).toUpperCase() + mezzo.tipologia.slice(1)}
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={stili.righeChip}>
        {tipologie.map((t) => (
          <TouchableOpacity
            key={t}
            style={[stili.chip, tipologiaScelta === t && stili.chipSelezionato]}
            onPress={() => {
              setTipologiaScelta(t);
              setErrore("");
            }}
          >
            <Text style={stili.chipIcona}>{ICONE_GUASTO[t] || "❓"}</Text>
            <Text style={[stili.chipTesto, tipologiaScelta === t && stili.chipTestoSelezionato]}>
              {ETICHETTE_GUASTO[t] || t}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TextInput
        style={stili.input}
        placeholder="Descrivi il problema riscontrato..."
        value={descrizione}
        onChangeText={(testo) => {
          setDescrizione(testo);
          setErrore("");
        }}
        multiline
      />

      {!!errore && <Text style={stili.errore}>{errore}</Text>}

      <View style={stili.righeBottoni}>
        <TouchableOpacity style={stili.bottoneContorno} onPress={onAnnulla}>
          <Text style={stili.testoBottoneContorno}>Annulla</Text>
        </TouchableOpacity>
        <TouchableOpacity style={stili.bottonePieno} onPress={invia} disabled={invio}>
          <Text style={stili.testoBottonePieno}>{invio ? "Invio..." : "Invia"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const stili = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  titolo: { fontSize: 18, fontWeight: "700", color: "#212121" },
  sottotitolo: { fontSize: 13, color: "#777", marginTop: 2, marginBottom: 14 },
  righeChip: { flexDirection: "row", marginBottom: 14 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  chipSelezionato: { backgroundColor: "#e3f2fd", borderColor: "#1565c0" },
  chipIcona: { fontSize: 14, marginRight: 6 },
  chipTesto: { fontSize: 13, color: "#555", fontWeight: "600" },
  chipTestoSelezionato: { color: "#1565c0" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    minHeight: 70,
    textAlignVertical: "top",
  },
  errore: { color: "#c62828", fontSize: 12, marginTop: 8 },
  righeBottoni: { flexDirection: "row", gap: 10, marginTop: 16 },
  bottoneContorno: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#999",
    borderRadius: 24,
    paddingVertical: 13,
    alignItems: "center",
  },
  testoBottoneContorno: { color: "#666", fontWeight: "700", fontSize: 14 },
  bottonePieno: {
    flex: 1,
    backgroundColor: "#1565c0",
    borderRadius: 24,
    paddingVertical: 13,
    alignItems: "center",
  },
  testoBottonePieno: { color: "white", fontWeight: "700", fontSize: 14 },
  iconaConferma: { fontSize: 40, textAlign: "center" },
  titoloConferma: { fontSize: 17, fontWeight: "700", color: "#212121", textAlign: "center", marginTop: 8 },
  testoConferma: { fontSize: 13, color: "#777", textAlign: "center", marginTop: 4, marginBottom: 16 },
});
