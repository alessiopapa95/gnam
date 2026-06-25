"""Endpoint REST: prenotazioni (modulo Controller: GestionePrenotazioni)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.controller_utente import ControllerUtente
from app.webserver.schemas import PrenotazioneRequest
from app.webserver.serializers import model_to_dict

router = APIRouter()


@router.post("/prenotazioni")
def crea_prenotazione(payload: PrenotazioneRequest, db: Session = Depends(get_db)):
    try:
        prenotazione = ControllerUtente.gestisciPrenotazione(db, payload.idUtente, payload.idMezzo)
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return model_to_dict(prenotazione)


@router.delete("/prenotazioni/{id}")
def annulla_prenotazione(id: int, db: Session = Depends(get_db)):
    esito = ControllerUtente.gestisciAnnullaPrenotazione(db, id)
    if not esito:
        raise HTTPException(status_code=404, detail="Prenotazione non trovata")
    return {"esito": esito}
