"""Controller di profilo: ControllerOperatore."""
from datetime import datetime

from sqlalchemy.orm import Session

from app.controller.gestione_flotta import GestioneFlotta
from app.controller.gestione_mappe import GestioneMappe
from app.controller.gestione_manutenzione import GestioneManutenzione
from app.controller.gestione_segnalazioni import GestioneSegnalazioni
from app.controller.gestione_account import GestioneAccount
from app.controller.gestione_report import GestioneReport
from app.model.mezzo import Mezzo


class ControllerOperatore:
    @staticmethod
    def avviaDashboard(db: Session) -> dict:
        return {
            "flotta": GestioneFlotta.getMezzi(db),
            "manutenzioniPianificate": GestioneManutenzione.getManutenzioniPianificate(db),
            "segnalazioniAperte": [s for s in GestioneSegnalazioni.getSegnalazioni(db) if s.stato != "chiusa"],
        }

    @staticmethod
    def monitoraFlotta(db: Session):
        return GestioneFlotta.getMezzi(db)

    @staticmethod
    def gestisciMezzi(db: Session):
        return GestioneFlotta.getMezzi(db)

    @staticmethod
    def aggiungiMezzo(
        db: Session,
        tipologia: str,
        scadenzaOmologazione=None,
        scadenzaAssicurazione=None,
        scadenzaRevisione=None,
    ) -> Mezzo:
        # Posizione e carica non le decide l'Operatore: arrivano dal
        # ServizioGeolocalizzazione. Un mezzo nuovo parte dal deposito,
        # a carica piena.
        mezzo = Mezzo(
            tipologia=tipologia,
            latitudine=GestioneFlotta.LAT_DEPOSITO,
            longitudine=GestioneFlotta.LON_DEPOSITO,
            livelloCaricaResidua=100,
            scadenzaOmologazione=scadenzaOmologazione,
            scadenzaAssicurazione=scadenzaAssicurazione,
            scadenzaRevisione=scadenzaRevisione,
        )
        GestioneFlotta.aggiungiMezzo(db, mezzo)
        return mezzo

    @staticmethod
    def modificaMezzo(db: Session, idMezzo: int, **campi) -> bool:
        # Posizione e carica non sono modificabili dall'Operatore: anche se
        # arrivassero nel payload, vengono ignorate qui.
        campi.pop("latitudine", None)
        campi.pop("longitudine", None)
        campi.pop("livelloCaricaResidua", None)
        return GestioneFlotta.modificaMezzo(db, idMezzo, **campi)

    @staticmethod
    def bloccaSbloccaMezzo(db: Session, idMezzo: int) -> bool:
        return GestioneFlotta.bloccaSbloccaMezzo(db, idMezzo)

    @staticmethod
    def eliminaMezzo(db: Session, idMezzo: int) -> bool:
        return GestioneFlotta.eliminaMezzo(db, idMezzo)

    @staticmethod
    def visualizzaZoneIndisponibilitaMezzi(db: Session, tempo: float = 24 * 7):
        return GestioneReport.getZoneIndisponibilita(db, tempo)

    @staticmethod
    def gestisciZoneNoFineCorsa(db: Session):
        return GestioneMappe.getZoneNoFineCorsa(db)

    @staticmethod
    def inserisciZonaNoFineCorsa(db: Session, punti: list[dict]):
        return GestioneMappe.inserisciZonaNoFineCorsa(db, punti)

    @staticmethod
    def eliminaZonaNoFineCorsa(db: Session, idZona: int) -> bool:
        return GestioneMappe.eliminaZonaNoFineCorsa(db, idZona)

    @staticmethod
    def gestisciManutenzioni(db: Session):
        return GestioneManutenzione.getManutenzioni(db)

    @staticmethod
    def avviaPianificazione(db: Session, idMezzo: int):
        return GestioneFlotta.getMezzo(db, idMezzo)

    @staticmethod
    def pianificaManutenzione(db: Session, idMezzo: int, tipo: str, data, descrizione: str | None = None):
        return GestioneManutenzione.pianificaManutenzione(db, idMezzo, tipo, data, descrizione)

    @staticmethod
    def getTipologieManutenzione() -> list[str]:
        return GestioneManutenzione.getTipologieManutenzione()

    @staticmethod
    def modificaManutenzione(
        db: Session,
        idManutenzione: int,
        idMezzo: int | None = None,
        tipo: str | None = None,
        data: datetime | None = None,
        descrizione: str | None = None,
        stato: str | None = None,
    ) -> bool:
        return GestioneManutenzione.modificaManutenzione(
            db, idManutenzione, idMezzo=idMezzo, tipo=tipo, dataIntervento=data, descrizione=descrizione, stato=stato
        )

    @staticmethod
    def eliminaManutenzione(db: Session, idManutenzione: int) -> bool:
        return GestioneManutenzione.eliminaManutenzione(db, idManutenzione)

    @staticmethod
    def gestisciSegnalazioni(db: Session):
        # OS-04: l'elenco mostra solo le segnalazioni non ancora concluse;
        # una volta conclusa, la segnalazione esce dall'elenco.
        return [s for s in GestioneSegnalazioni.getSegnalazioni(db) if s.stato != "chiusa"]

    @staticmethod
    def avanzaStatoSegnalazione(db: Session, idSegnalazione: int) -> str | None:
        return GestioneSegnalazioni.modificaSegnalazione(db, idSegnalazione)

    @staticmethod
    def getSegnalazioniPerManutenzione(db: Session):
        # Solo le segnalazioni non ancora chiuse hanno senso come origine di
        # una nuova manutenzione pianificata.
        return ControllerOperatore.gestisciSegnalazioni(db)

    @staticmethod
    def gestisciUtenti(db: Session):
        # OS-05: l'elenco riguarda gli utenti finali del servizio, non gli
        # account di operatori o pubblica amministrazione.
        return [u for u in GestioneAccount.getUtenti(db) if u.ruolo == "utente"]

    @staticmethod
    def gestisciStatoUtente(db: Session, idUtente: int):
        nuovo_stato = GestioneAccount.modificaStatoUtente(db, idUtente)
        if nuovo_stato is None:
            return None
        return ControllerOperatore.gestisciUtenti(db)
