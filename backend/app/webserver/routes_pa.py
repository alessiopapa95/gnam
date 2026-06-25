"""Endpoint REST: report e dashboard PA (Controller: ControllerPA, modulo GestioneReport)."""
from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.controller_pa import ControllerPA

router = APIRouter()


@router.get("/pa/dashboard")
def dashboard_pa(db: Session = Depends(get_db)):
    return ControllerPA.avviaDashboard(db)


@router.get("/report/zone-corse")
def report_zone_corse(
    dataInizio: date | None = None, dataFine: date | None = None, db: Session = Depends(get_db)
):
    return ControllerPA.visualizzaZonePerCorse(db, dataInizio, dataFine)


@router.get("/report/totale-km")
def report_totale_km(
    dataInizio: date | None = None, dataFine: date | None = None, db: Session = Depends(get_db)
):
    return ControllerPA.visualizzaTotaleKm(db, dataInizio, dataFine)


@router.get("/report/corse-giornaliere")
def report_corse_giornaliere(
    dataInizio: date | None = None, dataFine: date | None = None, db: Session = Depends(get_db)
):
    return ControllerPA.visualizzaCorseGiornaliere(db, dataInizio, dataFine)


@router.get("/report/validita-flotta")
def report_validita_flotta(db: Session = Depends(get_db)):
    return ControllerPA.visualizzaStatoValiditaFlotta(db)
