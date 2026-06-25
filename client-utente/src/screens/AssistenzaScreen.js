import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Linking, Alert, StyleSheet } from "react-native";
import { stili } from "../styles";
import { api } from "../api";

function RigaContatto({ icona, etichetta, valore, onPress }) {
  return (
    <TouchableOpacity style={contattiStili.riga} onPress={onPress}>
      <View style={contattiStili.cerchioIcona}>
        <Text style={contattiStili.icona}>{icona}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={contattiStili.etichetta}>{etichetta}</Text>
        <Text style={contattiStili.valore}>{valore}</Text>
      </View>
      <Text style={contattiStili.freccia}>›</Text>
    </TouchableOpacity>
  );
}

export default function AssistenzaScreen() {
  const [faq, setFaq] = useState([]);
  const [contatti, setContatti] = useState(null);

  useEffect(() => {
    api.faq().then(setFaq).catch((e) => Alert.alert("Errore", e.message));
    api.contatti().then(setContatti).catch(() => setContatti(null));
  }, []);

  function chiama() {
    if (contatti?.telefono) Linking.openURL(`tel:${contatti.telefono.replace(/\s/g, "")}`);
  }

  function scriviEmail() {
    if (contatti?.email) Linking.openURL(`mailto:${contatti.email}`);
  }

  return (
    <View style={stili.schermo}>
      <FlatList
        data={faq}
        keyExtractor={(f) => String(f.idFAQ)}
        contentContainerStyle={stili.contenuto}
        ListHeaderComponent={
          <View>
            <Text style={stili.titolo}>Assistenza</Text>

            {contatti && (
              <View style={contattiStili.card}>
                <Text style={contattiStili.titoloCard}>📞 Assistenza clienti</Text>
                <RigaContatto icona="✉️" etichetta="Scrivici una email" valore={contatti.email} onPress={scriviEmail} />
                <View style={contattiStili.separatore} />
                <RigaContatto icona="📱" etichetta="Chiamaci" valore={contatti.telefono} onPress={chiama} />
              </View>
            )}

            <Text style={stili.sottotitolo}>Domande frequenti</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={stili.card}>
            <Text style={stili.testo}>{item.domanda}</Text>
            <Text style={stili.testoSecondario}>{item.risposta}</Text>
          </View>
        )}
      />
    </View>
  );
}

const contattiStili = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 16,
    marginTop: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  titoloCard: { fontSize: 15, fontWeight: "700", color: "#212121", marginBottom: 10 },
  riga: { flexDirection: "row", alignItems: "center", paddingVertical: 6 },
  cerchioIcona: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#e3f2fd",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  icona: { fontSize: 19 },
  etichetta: { fontSize: 12, color: "#888" },
  valore: { fontSize: 15, fontWeight: "700", color: "#1565c0", marginTop: 1 },
  freccia: { fontSize: 22, color: "#ccc", marginLeft: 8 },
  separatore: { height: 1, backgroundColor: "#f0f0f0", marginVertical: 4 },
});
