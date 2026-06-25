"""Script di seed: popola il database con dati di esempio per poter provare
l'applicazione (mezzi, zone, tariffe, FAQ, contatti, badge, un utente di prova).

Uso: python -m app.persistenza.seed
"""
import random
from datetime import datetime, timedelta, date

from app.persistenza.db import SessionLocal, Base, engine, crea_tabelle
from app.model.utente import Utente
from app.model.mezzo import Mezzo
from app.model.tariffa import Tariffa
from app.model.zona_urbana import ZonaUrbana
from app.model.zona_no_fine_corsa import ZonaNoFineCorsa
from app.model.coordinate import Coordinate
from app.model.faq import FAQ
from app.model.contatti_servizio import ContattiServizio
from app.model.badge import Badge
from app.model.promozione import Promozione
from app.model.statistica import Statistica
from app.model.corsa import Corsa
from app.model.evento_telemetria import EventoTelemetria

# Centro citta' di Bari (Piazza del Ferrarese)
LAT_CENTRO = 41.1171
LON_CENTRO = 16.8719


def _popola(db) -> None:
    # Utente di prova
    utente_prova = Utente(
        nome="Alessio Papa",
        email="alessio.papa@zootropolis.city",
        password="password123",
        accountAttivo=True,
        dataRegistrazione=date.today(),
        ruolo="utente",
    )
    operatore_prova = Utente(
        nome="Judy Hopps",
        email="judy.hopps@gnam.city",
        password="password123",
        accountAttivo=True,
        dataRegistrazione=date.today(),
        ruolo="operatore",
    )
    pa_prova = Utente(
        nome="Sindaco Lionheart",
        email="sindaco@zootropolis.city",
        password="password123",
        accountAttivo=True,
        dataRegistrazione=date.today(),
        ruolo="pa",
    )
    # Altri utenti che hanno gia' usato il servizio in passato, usati solo
    # per popolare lo storico e i report della Pubblica Amministrazione
    # (non accedono mai dal client ViewUtente, che usa sempre Alessio Papa).
    utente_nadia = Utente(
        nome="Nadia Sudano", email="nadia.sudano@zootropolis.city", password="password123",
        accountAttivo=True, dataRegistrazione=date.today(), ruolo="utente",
    )
    utente_giacomo = Utente(
        nome="Giacomo Pignataro", email="giacomo.pignataro@zootropolis.city", password="password123",
        accountAttivo=True, dataRegistrazione=date.today(), ruolo="utente",
    )
    utente_mariolina = Utente(
        nome="Mariolina Vendola", email="mariolina.vendola@zootropolis.city", password="password123",
        accountAttivo=True, dataRegistrazione=date.today(), ruolo="utente",
    )

    # Altri utenti di esempio per popolare l'elenco utenti (OS-05): alcuni
    # gia' sospesi, per mostrare entrambi gli stati nella gestione account.
    utente_marco = Utente(
        nome="Marco Esposito", email="marco.esposito@zootropolis.city", password="password123",
        accountAttivo=True, dataRegistrazione=date.today() - timedelta(days=120), ruolo="utente",
    )
    utente_sara = Utente(
        nome="Sara Conti", email="sara.conti@zootropolis.city", password="password123",
        accountAttivo=True, dataRegistrazione=date.today() - timedelta(days=200), ruolo="utente",
    )
    utente_luca = Utente(
        nome="Luca Bianchi", email="luca.bianchi@zootropolis.city", password="password123",
        accountAttivo=False, dataRegistrazione=date.today() - timedelta(days=60), ruolo="utente",
    )
    utente_elena = Utente(
        nome="Elena Ferraro", email="elena.ferraro@zootropolis.city", password="password123",
        accountAttivo=False, dataRegistrazione=date.today() - timedelta(days=30), ruolo="utente",
    )
    utente_chiara = Utente(
        nome="Chiara Greco", email="chiara.greco@zootropolis.city", password="password123",
        accountAttivo=True, dataRegistrazione=date.today() - timedelta(days=10), ruolo="utente",
    )

    db.add_all([
        utente_prova, operatore_prova, pa_prova,
        utente_nadia, utente_giacomo, utente_mariolina,
        utente_marco, utente_sara, utente_luca, utente_elena, utente_chiara,
    ])
    db.commit()

    db.add(Statistica(idUtente=utente_prova.idUtente, kmPercorsi=0.0, numeroCorse=0,
                       Co2Risparmiata=0.0, ecoScore=0.0))

    # Tariffe per tipologia
    db.add_all([
        # La prenotazione e' sempre gratuita (UT-02), per questo costoPrenotazione e' 0 per tutte le tipologie.
        Tariffa(tipologia="bici", costoPrenotazione=0.0, costoSblocco=0.5, costoViaggio=0.10),
        Tariffa(tipologia="monopattino", costoPrenotazione=0.0, costoSblocco=1.0, costoViaggio=0.20),
        Tariffa(tipologia="scooter", costoPrenotazione=0.0, costoSblocco=1.5, costoViaggio=0.25),
        Tariffa(tipologia="auto", costoPrenotazione=0.0, costoSblocco=2.5, costoViaggio=0.35),
    ])

    # Mezzi della flotta
    mezzo_monopattino_vicino = Mezzo(
        # Unico mezzo vicino all'utente (~10 m): e' il solo con cui si puo'
        # prenotare/avviare una corsa dal client (soglia ~200 m).
        tipologia="monopattino", latitudine=41.109612, longitudine=16.881552,
        livelloCaricaResidua=75, stato="disponibile",
        scadenzaRevisione=datetime.utcnow() + timedelta(days=180),
        scadenzaAssicurazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
    )
    # Mezzi lontani (~800-1750 m): visibili sulla mappa ma troppo distanti
    # per essere prenotati o utilizzati dal client di test. Sono in zona Murat.
    mezzo_bici_1 = Mezzo(tipologia="bici", latitudine=LAT_CENTRO + 0.007, longitudine=LON_CENTRO + 0.005,
                         livelloCaricaResidua=100, stato="disponibile",
                         scadenzaRevisione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
                         scadenzaAssicurazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)))
    mezzo_bici_2 = Mezzo(tipologia="bici", latitudine=LAT_CENTRO - 0.008, longitudine=LON_CENTRO + 0.004,
                         livelloCaricaResidua=80, stato="disponibile",
                         scadenzaRevisione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
                         scadenzaAssicurazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)))
    mezzo_monopattino_manutenzione = Mezzo(
        # Scadenza di revisione volutamente scaduta: serve a dimostrare lo
        # stato "Non efficiente" nella validita' flotta della PA.
        tipologia="monopattino", latitudine=LAT_CENTRO - 0.006, longitudine=LON_CENTRO - 0.005,
        livelloCaricaResidua=15, stato="manutenzione",
        scadenzaRevisione=datetime.utcnow() - timedelta(days=2),
    )
    mezzo_monopattino_lontano = Mezzo(
        tipologia="monopattino", latitudine=LAT_CENTRO + 0.009, longitudine=LON_CENTRO - 0.011,
        livelloCaricaResidua=55, stato="disponibile",
        scadenzaRevisione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
        scadenzaAssicurazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)))
    mezzo_scooter = Mezzo(
        # Posizione verificata su terraferma (zona Madonnella/Japigia, Bari).
        tipologia="scooter", latitudine=41.1180, longitudine=16.8810,
        livelloCaricaResidua=90, stato="disponibile",
        scadenzaAssicurazione=datetime.utcnow() + timedelta(days=200),
        scadenzaRevisione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
        scadenzaOmologazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)))
    mezzo_auto = Mezzo(
        # Zona Carrassi.
        tipologia="auto", latitudine=LAT_CENTRO - 0.014, longitudine=LON_CENTRO - 0.010,
        livelloCaricaResidua=70, stato="disponibile",
        scadenzaAssicurazione=datetime.utcnow() + timedelta(days=5),
        scadenzaRevisione=datetime.utcnow() + timedelta(days=400),
        scadenzaOmologazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
    )
    # I tre mezzi seguenti servono solo a popolare lo storico delle corse
    # della PA in zone diverse: sono troppo lontani (>2 km) per apparire
    # nell'esplorazione del client utente.
    mezzo_bici_sahara = Mezzo(
        # Posizione verificata su terraferma (quartiere Madonnella, Bari).
        tipologia="bici", latitudine=41.1195, longitudine=16.8850,
        livelloCaricaResidua=85, stato="disponibile",
        scadenzaRevisione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
        scadenzaAssicurazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)))
    mezzo_scooter_sahara = Mezzo(
        # Posizione verificata su terraferma (quartiere Madonnella, Bari).
        tipologia="scooter", latitudine=41.1175, longitudine=16.8870,
        livelloCaricaResidua=65, stato="disponibile",
        scadenzaRevisione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
        scadenzaAssicurazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
        scadenzaOmologazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)))
    mezzo_monopattino_tundratown = Mezzo(
        tipologia="monopattino", latitudine=LAT_CENTRO - 0.020, longitudine=LON_CENTRO - 0.025,
        livelloCaricaResidua=45, stato="disponibile",
        scadenzaRevisione=datetime.utcnow() + timedelta(days=random.randint(30, 500)),
        scadenzaAssicurazione=datetime.utcnow() + timedelta(days=random.randint(30, 500)))

    mezzi = [
        mezzo_monopattino_vicino, mezzo_bici_1, mezzo_bici_2, mezzo_monopattino_manutenzione,
        mezzo_monopattino_lontano, mezzo_scooter, mezzo_auto, mezzo_bici_sahara,
        mezzo_scooter_sahara, mezzo_monopattino_tundratown,
    ]
    db.add_all(mezzi)
    db.flush()  # assegna gli idMezzo, servono per le corse storiche piu' sotto

    # Zone urbane (per i report): quartieri reali di Bari.
    db.add_all([
        ZonaUrbana(nome="Murat", latMin=LAT_CENTRO - 0.01, latMax=LAT_CENTRO + 0.01,
                   lonMin=LON_CENTRO - 0.01, lonMax=LON_CENTRO + 0.01),
        # Bounding box verificata su terraferma (il quartiere reale e' sulla
        # costa: spostandolo troppo a NE si finisce in mare).
        ZonaUrbana(nome="Madonnella", latMin=41.110, latMax=41.125,
                   lonMin=16.880, lonMax=16.895),
        ZonaUrbana(nome="Carrassi", latMin=LAT_CENTRO - 0.05, latMax=LAT_CENTRO - 0.01,
                   lonMin=LON_CENTRO - 0.05, lonMax=LON_CENTRO - 0.01),
    ])

    # Zone a divieto di fine corsa: piccole, dentro l'area visibile della
    # mappa di esplorazione, lontane da qualunque mezzo della flotta. Il
    # perimetro e' un poligono qualsiasi (sequenza di Coordinate), non un
    # semplice rettangolo: la prima e' un rettangolo, la seconda un
    # pentagono, per mostrare entrambi i casi fin dal primo avvio.
    zona_rettangolo = ZonaNoFineCorsa()
    lat0, lat1 = LAT_CENTRO + 0.003, LAT_CENTRO + 0.0045
    lon0, lon1 = LON_CENTRO - 0.005, LON_CENTRO - 0.0035
    zona_rettangolo.coordinate = [
        Coordinate(latitudine=lat0, longitudine=lon0, ordine=0),
        Coordinate(latitudine=lat0, longitudine=lon1, ordine=1),
        Coordinate(latitudine=lat1, longitudine=lon1, ordine=2),
        Coordinate(latitudine=lat1, longitudine=lon0, ordine=3),
    ]

    zona_pentagono = ZonaNoFineCorsa()
    lat0, lat1 = LAT_CENTRO - 0.004, LAT_CENTRO - 0.0025
    lon0, lon1 = LON_CENTRO + 0.001, LON_CENTRO + 0.0025
    lon_medio = (lon0 + lon1) / 2
    lat_medio = (lat0 + lat1) / 2
    zona_pentagono.coordinate = [
        Coordinate(latitudine=lat0, longitudine=lon0, ordine=0),
        Coordinate(latitudine=lat0, longitudine=lon1, ordine=1),
        Coordinate(latitudine=lat1, longitudine=lon1, ordine=2),
        Coordinate(latitudine=lat_medio, longitudine=lon_medio, ordine=3),  # rientranza
        Coordinate(latitudine=lat1, longitudine=lon0, ordine=4),
    ]

    db.add_all([zona_rettangolo, zona_pentagono])

    # Corse storiche gia' concluse e pagate, fatte da altri utenti (mai usati
    # dal client ViewUtente) per popolare i report della Pubblica
    # Amministrazione fin dal primo avvio. Gli orari sono relativi al momento
    # del seed (cosi' compaiono sempre come "recenti" a ogni riavvio/reset),
    # ma durata/distanza/costo sono fissi e identici a ogni esecuzione.
    ora = datetime.utcnow()

    def _corsa_storica(idUtente, mezzo, giorni_fa, ore_fa, durata_secondi, distanza_km, costo):
        inizio = ora - timedelta(days=giorni_fa, hours=ore_fa)
        return Corsa(
            idUtente=idUtente,
            idMezzo=mezzo.idMezzo,
            orarioInizio=inizio,
            orarioFine=inizio + timedelta(seconds=durata_secondi),
            durata=durata_secondi,
            stato="pagata",
            distanzaPercorsa=distanza_km,
            costoTotale=costo,
        )

    db.add_all([
        # Zona Murat (bici e monopattino)
        _corsa_storica(utente_nadia.idUtente, mezzo_bici_1, 3, 5, 480, 2.0, 1.3),
        _corsa_storica(utente_nadia.idUtente, mezzo_bici_2, 1, 8, 600, 2.5, 1.5),
        _corsa_storica(utente_nadia.idUtente, mezzo_bici_1, 0, 3, 300, 1.2, 0.9),
        _corsa_storica(utente_nadia.idUtente, mezzo_monopattino_vicino, 5, 7, 360, 1.4, 2.2),
        _corsa_storica(utente_giacomo.idUtente, mezzo_monopattino_vicino, 0, 4, 300, 1.2, 2.0),
        # Zona Carrassi (auto e monopattino)
        _corsa_storica(utente_giacomo.idUtente, mezzo_auto, 2, 11, 1100, 11.0, 8.4),
        _corsa_storica(utente_giacomo.idUtente, mezzo_auto, 6, 9, 1500, 14.0, 10.4),
        _corsa_storica(utente_mariolina.idUtente, mezzo_monopattino_tundratown, 3, 13, 480, 2.0, 2.6),
        _corsa_storica(utente_mariolina.idUtente, mezzo_monopattino_tundratown, 6, 8, 540, 2.3, 2.8),
        # Zona Madonnella (bici e scooter)
        _corsa_storica(utente_mariolina.idUtente, mezzo_bici_sahara, 4, 2, 720, 3.0, 1.8),
        _corsa_storica(utente_mariolina.idUtente, mezzo_bici_sahara, 0, 6, 540, 2.2, 1.4),
        _corsa_storica(utente_mariolina.idUtente, mezzo_scooter_sahara, 2, 10, 600, 4.0, 4.0),
        _corsa_storica(utente_nadia.idUtente, mezzo_scooter_sahara, 1, 16, 420, 2.8, 3.25),
    ])

    # Eventi di telemetria dell'ultima settimana (push periodico simulato
    # del ServizioGeolocalizzazione): servono a calcolare le ore di
    # indisponibilita' per zona (OS-02, fisso sull'ultima settimana). Gli
    # orari sono relativi al momento del seed; lasciando deliberatamente
    # delle ore scoperte in ciascuna zona si ottiene un gradiente
    # decrescente Murat < Carrassi < Madonnella, sempre identico a ogni
    # esecuzione.
    ORE_SETTIMANA = 24 * 7

    def _evento(mezzo, ore_fa, stato="disponibile"):
        return EventoTelemetria(
            idMezzo=mezzo.idMezzo,
            latitudine=mezzo.latitudine,
            longitudine=mezzo.longitudine,
            stato=stato,
            timestamp=ora - timedelta(hours=ore_fa),
        )

    eventi_telemetria = []
    # Murat: due mezzi si alternano ogni 2 ore, con un buco di 6 ore (20-25).
    eventi_telemetria += [_evento(mezzo_bici_1, h) for h in range(0, ORE_SETTIMANA, 2) if not (20 <= h <= 25)]
    eventi_telemetria += [_evento(mezzo_bici_2, h) for h in range(1, ORE_SETTIMANA, 2) if not (20 <= h <= 25)]
    # Carrassi: coperta solo ogni 6 ore da due mezzi alternati.
    eventi_telemetria += [_evento(mezzo_auto, h) for h in range(0, ORE_SETTIMANA, 6)]
    eventi_telemetria += [_evento(mezzo_monopattino_tundratown, h) for h in range(3, ORE_SETTIMANA, 6)]
    # Madonnella: un solo check-in al giorno, quasi sempre scoperta.
    eventi_telemetria += [_evento(mezzo_bici_sahara, h) for h in range(0, ORE_SETTIMANA, 24)]
    eventi_telemetria += [_evento(mezzo_scooter_sahara, 12)]
    db.add_all(eventi_telemetria)

    # FAQ
    db.add_all([
        FAQ(categoria="account", domanda="Come mi registro?",
            risposta="Apri l'app e segui la procedura di registrazione."),
        FAQ(categoria="corse", domanda="Come avvio una corsa?",
            risposta="Seleziona un mezzo disponibile sulla mappa e premi Avvia corsa."),
        FAQ(categoria="pagamenti", domanda="Quali metodi di pagamento sono accettati?",
            risposta="Carta di credito e wallet digitali."),
        FAQ(categoria="prenotazioni", domanda="Quanto dura una prenotazione gratuita?",
            risposta="La prenotazione blocca il mezzo per 30 minuti senza alcun costo."),
        FAQ(categoria="corse", domanda="Posso terminare la corsa ovunque?",
            risposta="No, alcune zone della citta' non consentono di terminare la corsa: l'app te lo segnala prima di provarci."),
        FAQ(categoria="guasti", domanda="Cosa faccio se trovo un mezzo danneggiato?",
            risposta="Seleziona il mezzo sulla mappa e usa 'Segnala un guasto' per indicare il problema riscontrato."),
        FAQ(categoria="promozioni", domanda="Come uso un codice promozionale?",
            risposta="Al momento del pagamento, dopo aver terminato la corsa, trovi un campo per inserire il codice prima di pagare."),
        FAQ(categoria="account", domanda="Come ottengo i green badge?",
            risposta="Accumulando corse, chilometri e ore di utilizzo, oppure provando tutti i tipi di mezzo disponibili."),
    ])

    # Contatti servizio
    db.add(ContattiServizio(email="gnam@help.it", telefono="+39 3333212564"))

    # Badge green: tre traguardi (bronzo/argento/oro) per ciascuna categoria,
    # piu' un badge unico per chi ha usato tutti i tipi di mezzo.
    db.add_all([
        # Corse effettuate
        Badge(nome="Prima Corsa", iconaUrl="🏁", soglia=1, categoria="corse", livello="bronzo",
              descrizione="Completa la tua prima corsa"),
        Badge(nome="Pendolare", iconaUrl="🏁", soglia=10, categoria="corse", livello="argento",
              descrizione="Completa 10 corse"),
        Badge(nome="Veterano GNAM", iconaUrl="🏁", soglia=100, categoria="corse", livello="oro",
              descrizione="Completa 100 corse"),
        # Km percorsi
        Badge(nome="Primo Chilometro", iconaUrl="📍", soglia=1, categoria="km", livello="bronzo",
              descrizione="Percorri il tuo primo chilometro"),
        Badge(nome="Esploratore Urbano", iconaUrl="📍", soglia=50, categoria="km", livello="argento",
              descrizione="Percorri 50 km in totale"),
        Badge(nome="Globetrotter", iconaUrl="📍", soglia=500, categoria="km", livello="oro",
              descrizione="Percorri 500 km in totale"),
        # Tempo totale di utilizzo (soglia in secondi)
        Badge(nome="Mezz'ora Green", iconaUrl="⏱", soglia=30 * 60, categoria="tempo", livello="bronzo",
              descrizione="Accumula 30 minuti di utilizzo"),
        Badge(nome="Dieci Ore Green", iconaUrl="⏱", soglia=10 * 3600, categoria="tempo", livello="argento",
              descrizione="Accumula 10 ore di utilizzo"),
        Badge(nome="Cento Ore Green", iconaUrl="⏱", soglia=100 * 3600, categoria="tempo", livello="oro",
              descrizione="Accumula 100 ore di utilizzo"),
        # Varieta' di mezzi usati
        Badge(nome="Multimodale", iconaUrl="🌈", soglia=4, categoria="varieta", livello="unico",
              descrizione="Effettua almeno una corsa con tutti e 4 i tipi di mezzo: bici, monopattino, scooter e auto"),
    ])

    # Promozioni di esempio: una valida, una scaduta, una monouso (per testare UT-10)
    db.add_all([
        Promozione(percentuale=20, scadenza=datetime.utcnow() + timedelta(days=30),
                   codicePromo="GNAM20", stato="attiva"),
        Promozione(percentuale=50, scadenza=datetime.utcnow() - timedelta(days=1),
                   codicePromo="SCADUTO50", stato="attiva"),
        Promozione(percentuale=10, scadenza=datetime.utcnow() + timedelta(days=30),
                   codicePromo="NUOVO10", stato="attiva", monouso=True),
    ])

    db.commit()
    print("Seed completato.")
    print(f"Utente di prova: {utente_prova.email} / password123")
    print(f"Operatore di prova: {operatore_prova.email} / password123")
    print(f"PA di prova: {pa_prova.email} / password123")


def seed() -> None:
    """Popola il database solo se e' vuoto (uso da riga di comando)."""
    crea_tabelle()
    db = SessionLocal()
    try:
        if db.query(Utente).count() > 0:
            print("Database gia' popolato, seed non eseguito.")
            return
        _popola(db)
    finally:
        db.close()


def reset_e_popola() -> None:
    """Cancella tutte le tabelle e ripopola il database da zero.

    Pensato SOLO per sviluppo/test (es. richiamato dal client a ogni login
    per ripartire sempre da uno stato pulito): non va usato in produzione.
    """
    Base.metadata.drop_all(bind=engine)
    crea_tabelle()
    db = SessionLocal()
    try:
        _popola(db)
    finally:
        db.close()


if __name__ == "__main__":
    seed()
