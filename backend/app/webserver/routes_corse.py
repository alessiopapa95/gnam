"""Endpoint REST: corse, tariffe e promozioni (modulo Controller: GestioneCorse)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.controller_utente import ControllerUtente
from app.webserver.schemas import CorsaRequest, PagamentoRequest, PromozioneRequest
from app.webserver.serializers import model_to_dict, model_list_to_dict

router = APIRouter()


@router.post("/corse")
def avvia_corsa(payload: CorsaRequest, db: Session = Depends(get_db)):
    try:
        corsa = ControllerUtente.avviaCorsa(db, payload.idUtente, payload.idMezzo)
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return model_to_dict(corsa)


@router.post("/corse/{id}/fine")
def termina_corsa(id: int, db: Session = Depends(get_db)):
    try:
        corsa = ControllerUtente.terminaCorsa(db, id)
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return model_to_dict(corsa)


@router.post("/corse/{id}/pagamento")
def paga_corsa(id: int, payload: PagamentoRequest, db: Session = Depends(get_db)):
    try:
        esito = ControllerUtente.gestisciPagamento(db, id, payload.tipo, payload.importo)
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return {"esito": esito}


@router.get("/corse")
def storico_corse(idUtente: int, db: Session = Depends(get_db)):
    # GestioneCorse.getStoricoCorse restituisce gia' dizionari arricchiti
    # con la tipologia del mezzo, non oggetti Corsa.
    return ControllerUtente.visualizzaStoricoCorse(db, idUtente)


@router.get("/tariffe")
def elenco_tariffe(db: Session = Depends(get_db)):
    tariffe = ControllerUtente.visualizzaTariffe(db)
    return model_list_to_dict(tariffe)


@router.post("/promozioni/applica")
def applica_promozione(payload: PromozioneRequest, db: Session = Depends(get_db)):
    try:
        totale = ControllerUtente.gestisciApplicaPromozione(db, payload.importoBase, payload.codicePromo)
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return {"totale": totale}
