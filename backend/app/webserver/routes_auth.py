"""Endpoint REST: autenticazione e account (modulo Controller: GestioneAccount)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.controller_utente import ControllerUtente
from app.webserver.schemas import LoginRequest, RegistrazioneRequest
from app.webserver.serializers import model_to_dict

router = APIRouter()


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    utente = ControllerUtente.login(db, payload.email, payload.password)
    if not utente:
        raise HTTPException(status_code=401, detail="Credenziali non valide")
    return model_to_dict(utente)


@router.post("/registrazione")
def registrazione(payload: RegistrazioneRequest, db: Session = Depends(get_db)):
    try:
        utente = ControllerUtente.registrazione(db, payload.nome, payload.email, payload.password)
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return model_to_dict(utente)
