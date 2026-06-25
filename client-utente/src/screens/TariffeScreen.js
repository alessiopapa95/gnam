import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Alert } from "react-native";
import { stili } from "../styles";
import { api } from "../api";

export default function TariffeScreen() {
  const [tariffe, setTariffe] = useState([]);

  useEffect(() => {
    api.tariffe().then(setTariffe).catch((e) => Alert.alert("Errore", e.message));
  }, []);

  return (
    <View style={stili.schermo}>
      <FlatList
        data={tariffe}
        keyExtractor={(t) => String(t.idTariffa)}
        contentContainerStyle={stili.contenuto}
        ListHeaderComponent={
          <View>
            <Text style={stili.titolo}>Tariffe</Text>
            <Text style={[stili.testoSecondario, { marginBottom: 10 }]}>
              La prenotazione e' sempre gratuita per i primi 30 minuti.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={stili.card}>
            <Text style={stili.testo}>{item.tipologia.toUpperCase()}</Text>
            <Text style={stili.testoSecondario}>Sblocco: € {item.costoSblocco}</Text>
            <Text style={stili.testoSecondario}>Al minuto: € {item.costoViaggio}</Text>
          </View>
        )}
      />
    </View>
  );
}
