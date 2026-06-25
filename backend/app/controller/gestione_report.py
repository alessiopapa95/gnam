"""Modulo funzionale GestioneReport (per la PA e l'operatore)."""
from datetime import datetime, timedelta, time

from sqlalchemy.orm import Session

from app.model.zona_urbana import ZonaUrbana
from app.model.corsa import Corsa
from app.model.mezzo import Mezzo
from app.model.evento_telemetria import EventoTelemetria


def _limiti_periodo(dataInizio=None, dataFine=None):
    """Converte due date (solo giorno) nei limiti datetime da/a usati per
    filtrare le corse, includendo per intero il giorno finale."""
    inizio = datetime.combine(dataInizio, time.min) if dataInizio else None
    fine = datetime.combine(dataFine, time.max) if dataFine else None
    return inizio, fine


TIPOLOGIE_MEZZO = ["bici", "monopattino", "scooter", "auto"]


class GestioneReport:
    @staticmethod
    def getZonePerCorse(db: Session, dataInizio=None, dataFine=None) -> list[dict]:
        inizio, fine = _limiti_periodo(dataInizio, dataFine)
        zone = ZonaUrbana.getZone(db)
        return [
            {
                "idZona": z.idZona,
                "nome": z.nome,
                "numeroCorse": z.contaCorse(db, inizio, fine),
                "latMin": z.latMin,
                "latMax": z.latMax,
                "lonMin": z.lonMin,
                "lonMax": z.lonMax,
            }
            for z in zone
        ]

    @staticmethod
    def getTotaleKmPerTipologia(db: Session, dataInizio=None, dataFine=None) -> list[dict]:
        inizio, fine = _limiti_periodo(dataInizio, dataFine)
        corse = Corsa.getCorseCompletate(db)
        mezzi_per_id = {m.idMezzo: m for m in Mezzo.getMezzi(db)}
        totali: dict[str, float] = {}
        for corsa in corse:
            if inizio is not None and corsa.orarioInizio < inizio:
                continue
            if fine is not None and corsa.orarioInizio > fine:
                continue
            mezzo = mezzi_per_id.get(corsa.idMezzo)
            tipologia = mezzo.tipologia if mezzo else "ignoto"
            totali[tipologia] = totali.get(tipologia, 0.0) + (corsa.distanzaPercorsa or 0.0)
        return [{"tipologia": t, "totaleKm": round(km, 2)} for t, km in totali.items()]

    @staticmethod
    def getCorseGiornaliere(db: Session, dataInizio=None, dataFine=None, giorni: int = 14) -> list[dict]:
        # Il conteggio e' suddiviso per tipologia di mezzo, cosi' la View
        # puo' mostrare per ogni giorno una barra colorata per ciascun tipo.
        inizio, fine = _limiti_periodo(dataInizio, dataFine)
        if inizio is None and fine is None:
            inizio = datetime.utcnow() - timedelta(days=giorni)
        corse = Corsa.getCorseCompletate(db)
        mezzi_per_id = {m.idMezzo: m for m in Mezzo.getMezzi(db)}
        conteggio: dict[str, dict[str, int]] = {}
        for corsa in corse:
            if inizio is not None and corsa.orarioInizio < inizio:
                continue
            if fine is not None and corsa.orarioInizio > fine:
                continue
            giorno = corsa.orarioInizio.date().isoformat()
            mezzo = mezzi_per_id.get(corsa.idMezzo)
            tipologia = mezzo.tipologia if mezzo and mezzo.tipologia in TIPOLOGIE_MEZZO else "altro"
            per_giorno = conteggio.setdefault(giorno, {t: 0 for t in TIPOLOGIE_MEZZO})
            per_giorno[tipologia] = per_giorno.get(tipologia, 0) + 1
        return [
            {"data": g, "numeroCorse": sum(per_tipologia.values()), **per_tipologia}
            for g, per_tipologia in sorted(conteggio.items())
        ]

    @staticmethod
    def getCaricoOperativoFlotta(db: Session) -> list[dict]:
        mezzi = Mezzo.getMezzi(db)
        per_stato: dict[str, int] = {}
        for m in mezzi:
            per_stato[m.stato] = per_stato.get(m.stato, 0) + 1
        return [{"stato": s, "numeroMezzi": n} for s, n in per_stato.items()]

    @staticmethod
    def getZoneIndisponibilita(db: Session, tempo: float = 24 * 7) -> list[dict]:
        # OS-02: per ciascuna zona urbana, numero di ore (nelle ultime
        # `tempo` ore) in cui nessun evento di telemetria segnalava un
        # mezzo disponibile al suo interno. Elenco ordinato in modo
        # decrescente per numero di ore di indisponibilita'.
        zone = ZonaUrbana.getZone(db)
        eventi = EventoTelemetria.getEventi(db, tempo)
        ora = datetime.utcnow()
        risultato = [
            {
                "idZona": z.idZona,
                "nome": z.nome,
                "oreIndisponibilita": z.calcolaOreIndisponibilita(eventi, tempo, ora),
            }
            for z in zone
        ]
        risultato.sort(key=lambda r: r["oreIndisponibilita"], reverse=True)
        return risultato

    @staticmethod
    def getStatoValiditaFlotta(db: Session) -> list[dict]:
        mezzi = Mezzo.getMezzi(db)
        ora = datetime.utcnow()
        etichette_scadenze = {
            "scadenzaOmologazione": "Omologazione",
            "scadenzaAssicurazione": "Assicurazione",
            "scadenzaRevisione": "Revisione",
        }
        risultato = []
        for m in mezzi:
            scadenze = {
                "scadenzaOmologazione": m.scadenzaOmologazione,
                "scadenzaAssicurazione": m.scadenzaAssicurazione,
                "scadenzaRevisione": m.scadenzaRevisione,
            }
            scadute = [
                f"{etichette_scadenze[nome]} scaduta il {data.strftime('%d/%m/%Y')}"
                for nome, data in scadenze.items() if data and data < ora
            ]
            risultato.append({
                "idMezzo": m.idMezzo,
                "tipologia": m.tipologia,
                "valido": len(scadute) == 0,
                "scadenzeNonValide": scadute,
            })
        return risultato

    @staticmethod
    def getEventiUltimi30Giorni(db: Session) -> list[EventoTelemetria]:
        return EventoTelemetria.getEventiUltimi30Giorni(db)
