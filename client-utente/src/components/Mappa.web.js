import React from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { COLORI_STATO, ICONE_TIPOLOGIA } from "../iconeMezzi";

/**
 * react-native-maps non supporta il web: su questa piattaforma mostriamo un
 * elenco semplificato al posto della mappa, mantenendo lo stesso
 * comportamento (tap su un mezzo -> onMezzoPress). La mappa vera
 * (MapView/Marker) e' in Mappa.native.js ed e' usata automaticamente su
 * iOS/Android grazie alla risoluzione per piattaforma di Metro.
 */
export default function Mappa({ mezzi = [], onMezzoPress, zoneNoFineCorsa = [] }) {
  return (
    <View style={stili.contenitore}>
      <Text style={stili.avviso}>
        🗺️ Mappa disponibile sull'app mobile (iOS/Android) - qui un elenco equivalente
        {zoneNoFineCorsa.length > 0 && ` (${zoneNoFineCorsa.length} zone vietate non visibili nell'elenco)`}
      </Text>
      <FlatList
        data={mezzi}
        keyExtractor={(m) => String(m.idMezzo)}
        contentContainerStyle={stili.lista}
        renderItem={({ item }) => (
          <TouchableOpacity style={stili.voce} onPress={() => onMezzoPress && onMezzoPress(item)}>
            <View style={[stili.badge, { backgroundColor: COLORI_STATO[item.stato] || "#888" }]}>
              <Text style={stili.icona}>{ICONE_TIPOLOGIA[item.tipologia] || "❓"}</Text>
            </View>
            <Text style={stili.testoVoce}>
              {item.tipologia.toUpperCase()} #{item.idMezzo} - {item.stato}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={stili.testoVoce}>Nessun mezzo disponibile nelle vicinanze.</Text>}
      />
    </View>
  );
}

const stili = StyleSheet.create({
  contenitore: { flex: 1, backgroundColor: "#e3f2fd" },
  avviso: { color: "#1565c0", textAlign: "center", fontSize: 12, padding: 10 },
  lista: { paddingHorizontal: 16, paddingBottom: 16 },
  voce: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  icona: { fontSize: 14 },
  testoVoce: { fontSize: 13, color: "#333" },
});
