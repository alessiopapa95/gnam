"""Endpoint REST: segnalazioni, FAQ, statistiche."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.controller_utente import ControllerUtente
from app.webserver.schemas import SegnalazioneRequest
from app.webserver.serializers import model_to_dict, model_list_to_dict

router = APIRouter()


@router.post("/segnalazioni")
def invia_segnalazione(payload: SegnalazioneRequest, db: Session = Depends(get_db)):
    try:
        segnalazione = ControllerUtente.inviaSegnalazione(
            db, payload.idMezzo, payload.tipologiaGuasto, payload.descrizione
        )
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return model_to_dict(segnalazione)


@router.get("/segnalazioni/tipologie")
def tipologie_guasto():
    return ControllerUtente.getTipologieGuasto()


@router.get("/faq")
def elenco_faq(db: Session = Depends(get_db)):
    faq = ControllerUtente.avviaAssistenza(db)
    return model_list_to_dict(faq)


@router.get("/contatti")
def contatti_servizio(db: Session = Depends(get_db)):
    contatti = ControllerUtente.getContatti(db)
    return model_to_dict(contatti)


@router.get("/statistiche")
def statistiche_utente(idUtente: int, db: Session = Depends(get_db)):
    risultato = ControllerUtente.visualizzaStatistiche(db, idUtente)
    # GestioneStatistiche.getStatisticheUtente restituisce i badge gia' come
    # dizionari arricchiti con lo stato sbloccato/bloccato.
    return {
        "statistica": model_to_dict(risultato["statistica"]),
        "badge": risultato["badge"],
    }
