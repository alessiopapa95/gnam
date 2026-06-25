"""Endpoint REST: mezzi e flotta (modulo Controller: GestioneFlotta)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.controller_utente import ControllerUtente
from app.controller.controller_operatore import ControllerOperatore
from app.webserver.serializers import model_list_to_dict, model_to_dict

router = APIRouter()


@router.get("/mezzi")
def avvia_esplorazione(lat: float, lon: float, db: Session = Depends(get_db)):
    mezzi = ControllerUtente.avviaEsplorazione(db, lat, lon)
    return model_list_to_dict(mezzi)


@router.get("/mezzi/{id}")
def dettaglio_mezzo(id: int, db: Session = Depends(get_db)):
    mezzo = ControllerUtente.getMezzoDettaglio(db, id)
    if not mezzo:
        raise HTTPException(status_code=404, detail="Mezzo non trovato")
    return model_to_dict(mezzo)


@router.get("/flotta")
def monitora_flotta(db: Session = Depends(get_db)):
    mezzi = ControllerOperatore.monitoraFlotta(db)
    return model_list_to_dict(mezzi)


@router.get("/zone/no-fine-corsa")
def zone_no_fine_corsa(db: Session = Depends(get_db)):
    zone = ControllerUtente.getZoneNoFineCorsa(db)
    return [{"idZona": z.idZona, "punti": z.getPunti()} for z in zone]
