import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { stili } from "../styles";
import { api } from "../api";

export default function LoginScreen({ onAutenticato }) {
  const [modalitaRegistrazione, setModalitaRegistrazione] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("alessio.papa@zootropolis.city");
  const [password, setPassword] = useState("password123");
  const [errore, setErrore] = useState("");
  const [caricamento, setCaricamento] = useState(false);

  async function gestisciInvio() {
    setErrore("");
    setCaricamento(true);
    try {
      // SOLO sviluppo/test: a ogni accesso il database torna allo stato
      // iniziale del seed, cosi' si riparte sempre da una situazione pulita
      // (nessuna corsa/prenotazione residua dai test precedenti).
      await api.resetDemo();
      const utente = modalitaRegistrazione
        ? await api.registrazione(nome, email, password)
        : await api.login(email, password);
      onAutenticato(utente);
    } catch (e) {
      setErrore(e.message);
    } finally {
      setCaricamento(false);
    }
  }

  return (
    <ScrollView style={stili.schermo} contentContainerStyle={stili.contenuto}>
      <Text style={stili.titolo}>GNAM - Zootropolis</Text>
      <Text style={stili.sottotitolo}>
        {modalitaRegistrazione ? "Registrazione" : "Accedi"}
      </Text>
      {!!errore && <Text style={stili.errore}>{errore}</Text>}
      {modalitaRegistrazione && (
        <TextInput style={stili.input} placeholder="Nome" value={nome} onChangeText={setNome} />
      )}
      <TextInput
        style={stili.input}
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={stili.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={stili.bottone} onPress={gestisciInvio} disabled={caricamento}>
        <Text style={stili.bottoneTesto}>
          {caricamento ? "Attendere..." : modalitaRegistrazione ? "Registrati" : "Accedi"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setModalitaRegistrazione(!modalitaRegistrazione)}>
        <Text style={{ marginTop: 14, textAlign: "center", color: "#1565c0" }}>
          {modalitaRegistrazione
            ? "Hai gia' un account? Accedi"
            : "Non hai un account? Registrati"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
