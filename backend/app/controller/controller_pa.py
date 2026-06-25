"""Controller di profilo: ControllerPA."""
from datetime import date

from sqlalchemy.orm import Session

from app.controller.gestione_report import GestioneReport


class ControllerPA:
    @staticmethod
    def avviaDashboard(db: Session) -> dict:
        return {
            "corsePerZona": GestioneReport.getZonePerCorse(db),
            "totaleKm": GestioneReport.getTotaleKmPerTipologia(db),
            "corseGiornaliere": GestioneReport.getCorseGiornaliere(db),
            "validitaFlotta": GestioneReport.getStatoValiditaFlotta(db),
        }

    @staticmethod
    def visualizzaZonePerCorse(db: Session, dataInizio: date | None = None, dataFine: date | None = None):
        return GestioneReport.getZonePerCorse(db, dataInizio, dataFine)

    @staticmethod
    def visualizzaTotaleKm(db: Session, dataInizio: date | None = None, dataFine: date | None = None):
        return GestioneReport.getTotaleKmPerTipologia(db, dataInizio, dataFine)

    @staticmethod
    def visualizzaCorseGiornaliere(db: Session, dataInizio: date | None = None, dataFine: date | None = None):
        return GestioneReport.getCorseGiornaliere(db, dataInizio, dataFine)

    @staticmethod
    def visualizzaStatoValiditaFlotta(db: Session):
        return GestioneReport.getStatoValiditaFlotta(db)
