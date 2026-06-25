import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { stili } from "./src/styles";
import LoginScreen from "./src/screens/LoginScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import EsploraScreen from "./src/screens/EsploraScreen";
import StoricoScreen from "./src/screens/StoricoScreen";
import TariffeScreen from "./src/screens/TariffeScreen";
import StatisticheScreen from "./src/screens/StatisticheScreen";
import AssistenzaScreen from "./src/screens/AssistenzaScreen";

const TAB = [
  { chiave: "dashboard", etichetta: "Home", icona: "🏠" },
  { chiave: "esplora", etichetta: "Esplora", icona: "🛴" },
  { chiave: "storico", etichetta: "Storico", icona: "🧾" },
  { chiave: "tariffe", etichetta: "Tariffe", icona: "💶" },
  { chiave: "statistiche", etichetta: "Green", icona: "🌱" },
  { chiave: "assistenza", etichetta: "Assistenza", icona: "❓" },
];

function AppInterno() {
  const [utente, setUtente] = useState(null);
  const [tabAttiva, setTabAttiva] = useState("dashboard");
  const [navigazioneBloccata, setNavigazioneBloccata] = useState(false);
  const insets = useSafeAreaInsets();

  function selezionaTab(chiave) {
    if (navigazioneBloccata && chiave !== "esplora") return;
    setTabAttiva(chiave);
  }

  if (!utente) {
    return (
      <View style={[stili.schermo, { paddingTop: insets.top }]}>
        <LoginScreen onAutenticato={setUtente} />
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <View style={[stili.schermo, { paddingTop: insets.top }]}>
      <View style={{ flex: 1 }}>
        {tabAttiva === "dashboard" && (
          <DashboardScreen utente={utente} onNaviga={(chiave) => setTabAttiva(chiave)} />
        )}
        {tabAttiva === "esplora" && (
          <EsploraScreen utente={utente} onStatoCorsaCambia={setNavigazioneBloccata} />
        )}
        {tabAttiva === "storico" && <StoricoScreen utente={utente} />}
        {tabAttiva === "tariffe" && <TariffeScreen utente={utente} />}
        {tabAttiva === "statistiche" && <StatisticheScreen utente={utente} />}
        {tabAttiva === "assistenza" && <AssistenzaScreen utente={utente} />}
      </View>
      <View style={[stili.tabBar, { paddingBottom: insets.bottom }]}>
        {TAB.map((tab) => {
          const disabilitata = navigazioneBloccata && tab.chiave !== "esplora";
          return (
            <TouchableOpacity
              key={tab.chiave}
              style={[stili.tabItem, disabilitata && { opacity: 0.35 }]}
              onPress={() => selezionaTab(tab.chiave)}
              disabled={disabilitata}
            >
              <Text style={{ fontSize: 18 }}>{tab.icona}</Text>
              <Text
                style={[
                  stili.tabTesto,
                  tabAttiva === tab.chiave && { color: "#2e7d32", fontWeight: "700" },
                ]}
              >
                {tab.etichetta}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <StatusBar style="auto" />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppInterno />
    </SafeAreaProvider>
  );
}
