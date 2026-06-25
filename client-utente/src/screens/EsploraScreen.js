import React, { useEffect, useState, useCallback, useRef } from "react";
import { View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { stili } from "../styles";
import { api } from "../api";
import Mappa from "../components/Mappa";
import PannelloMezzo from "../components/PannelloMezzo";
import PrenotazioneAttiva from "../components/PrenotazioneAttiva";
import CorsaInCorso from "../components/CorsaInCorso";
import RiepilogoCorsa from "../components/RiepilogoCorsa";
import ApplicaPromozione from "../components/ApplicaPromozione";
import SegnalaGuasto from "../components/SegnalaGuasto";
import LegendaZone from "../components/LegendaZone";
import { calcolaDistanzaMetri, SOGLIA_DISTANZA_METRI } from "../distanza";

const LAT_CENTRO = 41.109693;
const LON_CENTRO = 16.881584;

export default function EsploraScreen({ utente, onStatoCorsaCambia }) {
  const [mezzi, setMezzi] = useState([]);
  const [zoneNoFineCorsa, setZoneNoFineCorsa] = useState([]);
  const [corsaAttiva, setCorsaAttiva] = useState(null);
  const [prenotazioneAttiva, setPrenotazioneAttiva] = useState(null);
  const [mezzoPrenotato, setMezzoPrenotato] = useState(null);
  const [scadenzaPrenotazione, setScadenzaPrenotazione] = useState(null);
  const [secondiTotali, setSecondiTotali] = useState(0);
  const [secondiRimanenti, setSecondiRimanenti] = useState(0);
  const [mezzoSelezionato, setMezzoSelezionato] = useState(null);
  const [segnalazioneAperta, setSegnalazioneAperta] = useState(false);
  const [mezzoInUso, setMezzoInUso] = useState(null);
  const [inizioCorsaMs, setInizioCorsaMs] = useState(null);
  const [secondiCorsa, setSecondiCorsa] = useState(0);
  const [riepilogo, setRiepilogo] = useState(null);
  const [importoDaPagare, setImportoDaPagare] = useState(null);
  const scadenzaGestita = useRef(false);
  const corsaAttivaRef = useRef(null);
  corsaAttivaRef.current = corsaAttiva;

  // Mentre una prenotazione e' attiva o una corsa e' in corso, sulla mappa
  // resta visibile solo quel mezzo: gli altri tornano visibili quando la
  // prenotazione viene annullata o la corsa termina.
  const mezziMappa =
    prenotazioneAttiva && mezzoPrenotato
      ? [mezzoPrenotato]
      : corsaAttiva?.stato === "in_corso" && mezzoInUso
        ? [mezzoInUso]
        : mezzi;

  const carica = useCallback(async (silenzioso = false) => {
    try {
      const dati = await api.esploraMezzi(LAT_CENTRO, LON_CENTRO);
      setMezzi(dati);
    } catch (e) {
      if (!silenzioso) Alert.alert("Errore", e.message);
    }
  }, []);

  // La mappa si aggiorna automaticamente ogni 3 secondi, come il monitoraggio
  // flotta lato operatore: i fallimenti del polling in background non
  // mostrano un Alert per non disturbare l'utente ad ogni richiesta.
  useEffect(() => {
    const intervallo = setInterval(() => carica(true), 3000);
    return () => clearInterval(intervallo);
  }, [carica]);

  useEffect(() => {
    carica();
  }, [carica]);

  // Le zone a divieto di fine corsa si mostrano solo mentre una corsa e' in
  // corso: e' il momento in cui all'Utente serve sapere dove non puo' finirla.
  // Le ricarichiamo proprio quando la corsa inizia (non solo all'apertura
  // dello schermo), cosi' eventuali zone inserite nel frattempo dall'Operatore
  // sono sempre aggiornate.
  const corsaInCorso = corsaAttiva?.stato === "in_corso";
  useEffect(() => {
    if (corsaInCorso) {
      api.zoneNoFineCorsa().then(setZoneNoFineCorsa).catch(() => setZoneNoFineCorsa([]));
    }
  }, [corsaInCorso]);
  const zoneDaMostrare = corsaInCorso ? zoneNoFineCorsa : [];

  // Mentre una corsa e' attiva o in attesa di pagamento, l'Utente non deve
  // poter abbandonare lo schermo per evitare di pagare.
  useEffect(() => {
    onStatoCorsaCambia?.(!!corsaAttiva);
    return () => onStatoCorsaCambia?.(false);
  }, [corsaAttiva, onStatoCorsaCambia]);

  // Durante una corsa in corso non si possono selezionare altri mezzi sulla mappa.
  const selezionaMezzo = useCallback((mezzo) => {
    if (corsaAttivaRef.current?.stato === "in_corso") return;
    setMezzoSelezionato(mezzo);
  }, []);
  const chiudiPannello = useCallback(() => {
    setMezzoSelezionato(null);
    setSegnalazioneAperta(false);
  }, []);

  function distanzaDaUtente(mezzo) {
    return calcolaDistanzaMetri(LAT_CENTRO, LON_CENTRO, mezzo.latitudine, mezzo.longitudine);
  }

  // Countdown della prenotazione gratuita (30 minuti, UT-02).
  useEffect(() => {
    if (!scadenzaPrenotazione) {
      setSecondiRimanenti(0);
      return;
    }
    scadenzaGestita.current = false;
    const aggiorna = () => {
      const restanti = Math.max(0, Math.round((scadenzaPrenotazione - Date.now()) / 1000));
      setSecondiRimanenti(restanti);
      if (restanti <= 0 && !scadenzaGestita.current) {
        scadenzaGestita.current = true;
        gestisciScadenzaPrenotazione();
      }
    };
    aggiorna();
    const intervallo = setInterval(aggiorna, 1000);
    return () => clearInterval(intervallo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scadenzaPrenotazione]);

  // Timer della corsa in corso (conta in avanti, si ferma quando termina).
  useEffect(() => {
    if (!inizioCorsaMs || corsaAttiva?.stato !== "in_corso") return;
    const aggiorna = () => setSecondiCorsa(Math.floor((Date.now() - inizioCorsaMs) / 1000));
    aggiorna();
    const intervallo = setInterval(aggiorna, 1000);
    return () => clearInterval(intervallo);
  }, [inizioCorsaMs, corsaAttiva?.stato]);

  function pulisciPrenotazione() {
    setPrenotazioneAttiva(null);
    setMezzoPrenotato(null);
    setScadenzaPrenotazione(null);
  }

  async function gestisciScadenzaPrenotazione() {
    if (!prenotazioneAttiva) return;
    const idPrenotazione = prenotazioneAttiva.idPrenotazione;
    pulisciPrenotazione();
    try {
      await api.annullaPrenotazione(idPrenotazione);
    } catch {
      // la prenotazione potrebbe essere gia' stata chiusa lato server
    }
    Alert.alert("Prenotazione scaduta", "Il tempo gratuito di 30 minuti e' terminato.");
    carica();
  }

  async function prenota(mezzo) {
    // La prenotazione e' consentita anche per mezzi lontani: se l'utente non
    // riesce ad avvicinarsi non potra' avviare la corsa e dovra' annullarla.
    try {
      const prenotazione = await api.creaPrenotazione(utente.idUtente, mezzo.idMezzo);
      setPrenotazioneAttiva(prenotazione);
      setMezzoPrenotato(mezzo);
      setSecondiTotali(prenotazione.durataMassima * 60);
      setScadenzaPrenotazione(Date.now() + prenotazione.durataMassima * 60 * 1000);
      setMezzoSelezionato(null);
      carica();
    } catch (e) {
      Alert.alert("Impossibile prenotare", e.message);
    }
  }

  function annullaPrenotazione() {
    if (!prenotazioneAttiva) return;
    Alert.alert(
      "Annullare la prenotazione?",
      "Il mezzo tornera' disponibile per tutti gli utenti.",
      [
        { text: "No", style: "cancel" },
        { text: "Si'", style: "destructive", onPress: confermaAnnullaPrenotazione },
      ]
    );
  }

  async function confermaAnnullaPrenotazione() {
    if (!prenotazioneAttiva) return;
    const idPrenotazione = prenotazioneAttiva.idPrenotazione;
    pulisciPrenotazione();
    await api.annullaPrenotazione(idPrenotazione);
    carica();
  }

  async function avviaCorsa(mezzo) {
    if (distanzaDaUtente(mezzo) > SOGLIA_DISTANZA_METRI) {
      Alert.alert("Mezzo troppo lontano", "Non puoi avviare la corsa con un mezzo lontano.");
      return;
    }
    try {
      const corsa = await api.avviaCorsa(utente.idUtente, mezzo.idMezzo);
      setCorsaAttiva(corsa);
      setMezzoInUso(mezzo);
      setInizioCorsaMs(Date.now());
      pulisciPrenotazione();
      setMezzoSelezionato(null);
      carica();
    } catch (e) {
      Alert.alert("Errore", e.message);
    }
  }

  async function terminaCorsa() {
    try {
      const corsa = await api.terminaCorsa(corsaAttiva.idCorsa);
      setCorsaAttiva(corsa);
      setImportoDaPagare(corsa.costoTotale);
      carica();
    } catch (e) {
      Alert.alert("Errore", e.message);
    }
  }

  async function paga() {
    try {
      const esito = await api.pagaCorsa(corsaAttiva.idCorsa, "carta", importoDaPagare);
      if (esito.esito) {
        setRiepilogo({
          mezzo: mezzoInUso,
          durataSecondi: secondiCorsa,
          distanzaPercorsa: corsaAttiva.distanzaPercorsa,
          costoTotale: importoDaPagare,
        });
        setCorsaAttiva(null);
        setMezzoInUso(null);
        setInizioCorsaMs(null);
        setSecondiCorsa(0);
        setImportoDaPagare(null);
        carica();
      } else {
        Alert.alert("Pagamento non riuscito", "Riprova piu' tardi.");
      }
    } catch (e) {
      Alert.alert("Errore", e.message);
    }
  }

  function chiudiRiepilogo() {
    setRiepilogo(null);
  }

  return (
    <KeyboardAvoidingView
      style={stili.schermo}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
    >
      <Mappa
        latCentro={LAT_CENTRO}
        lonCentro={LON_CENTRO}
        mezzi={mezziMappa}
        onMezzoPress={selezionaMezzo}
        zoneNoFineCorsa={zoneDaMostrare}
      />

      {corsaInCorso && zoneDaMostrare.length > 0 && (
        <View style={stili.overlayLegenda}>
          <LegendaZone />
        </View>
      )}

      {corsaAttiva && corsaAttiva.stato !== "pagata" && (
        <View style={stili.overlayAlto}>
          <CorsaInCorso
            mezzo={mezzoInUso}
            secondiTrascorsi={secondiCorsa}
            stato={corsaAttiva.stato}
          />
        </View>
      )}

      {corsaAttiva && corsaAttiva.stato !== "pagata" && (
        <View style={[stili.card, stili.overlayBasso]}>
          {corsaAttiva.stato === "in_corso" ? (
            <TouchableOpacity style={stili.bottone} onPress={terminaCorsa}>
              <Text style={stili.bottoneTesto}>Termina corsa</Text>
            </TouchableOpacity>
          ) : (
            <>
              <View style={{ marginBottom: 12 }}>
                <ApplicaPromozione
                  importoBase={corsaAttiva.costoTotale}
                  onApplicato={setImportoDaPagare}
                />
              </View>
              <Text style={stili.costoDaPagare}>Totale: € {importoDaPagare}</Text>
              <TouchableOpacity style={stili.bottone} onPress={paga}>
                <Text style={stili.bottoneTesto}>Paga</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      {riepilogo && (
        <View style={stili.overlayBasso}>
          <RiepilogoCorsa
            mezzo={riepilogo.mezzo}
            durataSecondi={riepilogo.durataSecondi}
            distanzaPercorsa={riepilogo.distanzaPercorsa}
            costoTotale={riepilogo.costoTotale}
            onChiudi={chiudiRiepilogo}
          />
        </View>
      )}

      {!corsaAttiva && prenotazioneAttiva && (
        <View style={stili.overlayAlto}>
          <PrenotazioneAttiva
            mezzo={mezzoPrenotato}
            secondiRimanenti={secondiRimanenti}
            secondiTotali={secondiTotali}
            onAnnulla={annullaPrenotazione}
            onAvviaCorsa={() => avviaCorsa(mezzoPrenotato)}
          />
        </View>
      )}

      {mezzoSelezionato && !segnalazioneAperta && (
        <View style={stili.overlayBasso}>
          <PannelloMezzo
            mezzo={mezzoSelezionato}
            onClose={chiudiPannello}
            onPrenota={() => prenota(mezzoSelezionato)}
            onAvviaCorsa={() => avviaCorsa(mezzoSelezionato)}
            onSegnalaGuasto={() => setSegnalazioneAperta(true)}
            prenotazioneBloccata={!!prenotazioneAttiva}
          />
        </View>
      )}

      {mezzoSelezionato && segnalazioneAperta && (
        <View style={stili.overlayBasso}>
          <SegnalaGuasto
            mezzo={mezzoSelezionato}
            onAnnulla={() => setSegnalazioneAperta(false)}
            onInviata={chiudiPannello}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
