"""Modulo funzionale GestioneCorse: avvio/fine corsa, tariffe, pagamento, promozioni.

E' l'unico modulo che contatta il sistema di pagamento esterno: non esiste
un modulo GestionePagamenti separato.
"""
from sqlalchemy.orm import Session

from app.model.corsa import Corsa
from app.model.mezzo import Mezzo
from app.model.prenotazione import Prenotazione
from app.model.tariffa import Tariffa
from app.model.promozione import Promozione
from app.services.sistema_pagamento import SistemaPagamento
from app.controller.gestione_statistiche import GestioneStatistiche

sistema_pagamento = SistemaPagamento()

VELOCITA_MEDIA_KM_MIN = {"bici": 0.25, "monopattino": 0.30, "scooter": 0.5, "auto": 0.6}


class GestioneCorse:
    @staticmethod
    def creaCorsa(db: Session, idUtente: int, idMezzo: int) -> Corsa:
        mezzo = db.query(Mezzo).filter(Mezzo.idMezzo == idMezzo).first()
        if not mezzo:
            raise ValueError("Mezzo non trovato")
        if mezzo.statoBlocco or mezzo.stato == "manutenzione":
            raise ValueError("Mezzo non utilizzabile")
        prenotazione_attiva = Prenotazione.verificaPrenotazioneAttiva(db, idMezzo)
        if prenotazione_attiva and prenotazione_attiva.idUtente != idUtente:
            raise ValueError("Mezzo prenotato da un altro utente")

        corsa = Corsa(idUtente=idUtente, idMezzo=idMezzo)
        corsa.salva(db)
        mezzo.cambiaStato(db, "in_uso")
        if prenotazione_attiva:
            prenotazione_attiva.converti(db)
        return corsa

    @staticmethod
    def calcolaTotale(db: Session, durata: float, tipologia: str) -> float:
        tariffa = Tariffa.getTariffaPerTipologia(db, tipologia)
        if not tariffa:
            raise ValueError("Tariffa non trovata per la tipologia")
        return round(tariffa.costoSblocco + tariffa.costoViaggio * durata, 2)

    @staticmethod
    def concludiCorsa(db: Session, idCorsa: int) -> Corsa:
        corsa = Corsa.getCorsaSingola(db, idCorsa)
        if not corsa:
            raise ValueError("Corsa non trovata")
        if corsa.stato != "in_corso":
            raise ValueError("Corsa non in corso")
        corsa.concludi(db)  # corsa.durata e' in secondi
        mezzo = db.query(Mezzo).filter(Mezzo.idMezzo == corsa.idMezzo).first()
        if mezzo:
            mezzo.cambiaStato(db, "disponibile")
        tipologia = mezzo.tipologia if mezzo else "bici"
        durata_minuti = corsa.durata / 60
        totale = GestioneCorse.calcolaTotale(db, durata_minuti, tipologia)
        corsa.setCostoTotale(db, totale)
        corsa.distanzaPercorsa = round(durata_minuti * VELOCITA_MEDIA_KM_MIN.get(tipologia, 0.25), 2)
        db.commit()
        GestioneStatistiche.aggiornaStatistiche(db, corsa.idUtente, corsa.distanzaPercorsa, corsa.durata)
        return corsa

    @staticmethod
    def processaPagamento(db: Session, idCorsa: int, tipo: str, importo: float | None = None) -> bool:
        corsa = Corsa.getCorsaSingola(db, idCorsa)
        if not corsa or corsa.costoTotale is None:
            raise ValueError("Corsa non terminata o senza importo")
        # Se l'Utente ha applicato una promozione (UT-10) l'importo da
        # addebitare e' quello scontato passato dal client; altrimenti si usa
        # il costo calcolato a fine corsa.
        importo_da_pagare = importo if importo is not None else corsa.costoTotale
        esito = sistema_pagamento.processaPagamento(importo_da_pagare)
        if esito:
            corsa.costoTotale = importo_da_pagare
            corsa.stato = "pagata"
            db.commit()
        return esito

    @staticmethod
    def getStoricoCorse(db: Session, idUtente: int) -> list[dict]:
        # Lo storico mostra una corsa solo dopo che e' stata terminata, non
        # mentre e' ancora in corso. Arricchisce ogni corsa con la tipologia
        # del mezzo usato, utile alla View per mostrarla invece dello stato.
        corse = [c for c in Corsa.getCorseUtente(db, idUtente) if c.stato != "in_corso"]
        mezzi_per_id = {m.idMezzo: m for m in Mezzo.getMezzi(db)}
        return [
            {
                "idCorsa": c.idCorsa,
                "tipologia": mezzi_per_id[c.idMezzo].tipologia if c.idMezzo in mezzi_per_id else "ignoto",
                "orarioInizio": c.orarioInizio,
                "orarioFine": c.orarioFine,
                "durata": c.durata,
                "distanzaPercorsa": c.distanzaPercorsa,
                "costoTotale": c.costoTotale,
                "stato": c.stato,
            }
            for c in sorted(corse, key=lambda c: c.orarioInizio, reverse=True)
        ]

    @staticmethod
    def getTariffe(db: Session) -> list[Tariffa]:
        return Tariffa.getTariffe(db)

    @staticmethod
    def applicaPromozione(db: Session, importoBase: float, codicePromo: str) -> float:
        # UT-10: distingue i due scenari alternativi (codice non trovato /
        # codice trovato ma non valido) con messaggi diversi.
        promo = Promozione.trovaCodice(db, codicePromo)
        if not promo:
            raise ValueError("Codice promozione non trovato")
        if not promo.isValido():
            raise ValueError("Codice promozione non valido")
        sconto = GestioneCorse.calcolaSconto(importoBase, promo.getPercentuale())
        if promo.monouso:
            promo.blocca(db)  # disponibile solo al primo utilizzo
        return sconto

    @staticmethod
    def calcolaSconto(importoBase: float, percentuale: float) -> float:
        return round(importoBase * (1 - percentuale / 100), 2)
