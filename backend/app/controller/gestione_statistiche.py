"""Modulo funzionale GestioneStatistiche (sezione green dell'app utente)."""
from sqlalchemy.orm import Session

from app.model.statistica import Statistica
from app.model.badge import Badge
from app.model.corsa import Corsa
from app.model.mezzo import Mezzo

NUMERO_TIPOLOGIE_MEZZO = 4  # bici, monopattino, scooter, auto


class GestioneStatistiche:
    @staticmethod
    def _creaStatisticaVuota(db: Session, idUtente: int) -> Statistica:
        statistica = Statistica(idUtente=idUtente, kmPercorsi=0.0, numeroCorse=0,
                                 Co2Risparmiata=0.0, ecoScore=0.0, tempoTotaleSecondi=0)
        statistica.salva(db)
        return statistica

    @staticmethod
    def getTipologieMezzoUsate(db: Session, idUtente: int) -> set[str]:
        righe = (
            db.query(Mezzo.tipologia)
            .join(Corsa, Corsa.idMezzo == Mezzo.idMezzo)
            .filter(Corsa.idUtente == idUtente, Corsa.stato.in_(["conclusa", "pagata"]))
            .distinct()
            .all()
        )
        return {tipologia for (tipologia,) in righe}

    @staticmethod
    def _valoreUtenteCategoria(categoria: str, statistica: Statistica, numeroTipologieUsate: int) -> float:
        if categoria == "corse":
            return statistica.numeroCorse
        if categoria == "km":
            return statistica.kmPercorsi
        if categoria == "tempo":
            return statistica.tempoTotaleSecondi
        if categoria == "varieta":
            return numeroTipologieUsate
        return 0

    @staticmethod
    def getStatisticheUtente(db: Session, idUtente: int) -> dict:
        statistica = Statistica.getStatistica(db, idUtente)
        if not statistica:
            statistica = GestioneStatistiche._creaStatisticaVuota(db, idUtente)

        tipologie_usate = GestioneStatistiche.getTipologieMezzoUsate(db, idUtente)
        numero_tipologie_usate = len(tipologie_usate)

        badge_con_stato = []
        for b in Badge.getBadge(db):
            valore_utente = GestioneStatistiche._valoreUtenteCategoria(b.categoria, statistica, numero_tipologie_usate)
            badge_con_stato.append({
                "idBadge": b.idBadge,
                "nome": b.nome,
                "iconaUrl": b.iconaUrl,
                "soglia": b.soglia,
                "categoria": b.categoria,
                "livello": b.livello,
                "descrizione": b.descrizione,
                "sbloccato": valore_utente >= b.soglia,
                "valoreAttuale": valore_utente,
            })

        return {"statistica": statistica, "badge": badge_con_stato}

    @staticmethod
    def aggiornaStatistiche(db: Session, idUtente: int, km: float, durataSecondi: int = 0) -> Statistica:
        statistica = Statistica.getStatistica(db, idUtente)
        if not statistica:
            statistica = GestioneStatistiche._creaStatisticaVuota(db, idUtente)
        statistica.kmPercorsi += km
        statistica.numeroCorse += 1
        statistica.tempoTotaleSecondi += int(durataSecondi)
        statistica.Co2Risparmiata += km * 0.12  # stima kg di CO2 risparmiata per km
        statistica.ecoScore = round(statistica.Co2Risparmiata / max(statistica.numeroCorse, 1), 2)
        db.commit()
        return statistica
