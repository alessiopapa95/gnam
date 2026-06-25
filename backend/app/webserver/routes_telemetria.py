"""Endpoint REST: telemetria (chiamato dal servizio esterno di geolocalizzazione)."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.gestione_flotta import GestioneFlotta
from app.webserver.schemas import TelemetriaRequest

router = APIRouter()


@router.post("/telemetria/posizioni")
def ricevi_posizioni(payload: TelemetriaRequest, db: Session = Depends(get_db)):
    posizioni = [p.model_dump() for p in payload.posizioni]
    aggiornati = GestioneFlotta.riceviPosizioni(db, posizioni)
    return {"aggiornati": aggiornati}
