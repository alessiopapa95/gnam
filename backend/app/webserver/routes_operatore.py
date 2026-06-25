"""Endpoint REST: manutenzioni e zone (modulo Controller: GestioneManutenzione, GestioneMappe)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.persistenza.db import get_db
from app.controller.controller_operatore import ControllerOperatore
from app.webserver.schemas import (
    ManutenzioneRequest,
    ModificaManutenzioneRequest,
    ZonaNoFineCorsaRequest,
    MezzoRequest,
    ModificaMezzoRequest,
)
from app.webserver.serializers import model_list_to_dict, model_to_dict

router = APIRouter()


@router.get("/manutenzioni")
def elenco_manutenzioni(db: Session = Depends(get_db)):
    manutenzioni = ControllerOperatore.gestisciManutenzioni(db)
    return model_list_to_dict(manutenzioni)


@router.get("/manutenzioni/tipologie")
def tipologie_manutenzione():
    return ControllerOperatore.getTipologieManutenzione()


@router.post("/manutenzioni")
def pianifica_manutenzione(payload: ManutenzioneRequest, db: Session = Depends(get_db)):
    manutenzione = ControllerOperatore.pianificaManutenzione(
        db, payload.idMezzo, payload.tipo, payload.data, payload.descrizione
    )
    return model_to_dict(manutenzione)


@router.put("/manutenzioni/{idManutenzione}")
def modifica_manutenzione(idManutenzione: int, payload: ModificaManutenzioneRequest, db: Session = Depends(get_db)):
    ok = ControllerOperatore.modificaManutenzione(
        db, idManutenzione, payload.idMezzo, payload.tipo, payload.data, payload.descrizione, payload.stato
    )
    if not ok:
        raise HTTPException(status_code=404, detail="Manutenzione non trovata")
    return {"esito": True}


@router.delete("/manutenzioni/{idManutenzione}")
def elimina_manutenzione(idManutenzione: int, db: Session = Depends(get_db)):
    ok = ControllerOperatore.eliminaManutenzione(db, idManutenzione)
    if not ok:
        raise HTTPException(status_code=404, detail="Manutenzione non trovata")
    return {"esito": True}


@router.get("/segnalazioni")
def elenco_segnalazioni_per_manutenzione(db: Session = Depends(get_db)):
    segnalazioni = ControllerOperatore.getSegnalazioniPerManutenzione(db)
    return model_list_to_dict(segnalazioni)


@router.put("/segnalazioni/{idSegnalazione}/avanza")
def avanza_stato_segnalazione(idSegnalazione: int, db: Session = Depends(get_db)):
    nuovo_stato = ControllerOperatore.avanzaStatoSegnalazione(db, idSegnalazione)
    if nuovo_stato is None:
        raise HTTPException(status_code=404, detail="Segnalazione non trovata")
    return {"stato": nuovo_stato}


def _utente_senza_password(utente) -> dict:
    dati = model_to_dict(utente)
    dati.pop("password", None)
    return dati


@router.get("/utenti")
def elenco_utenti(db: Session = Depends(get_db)):
    utenti = ControllerOperatore.gestisciUtenti(db)
    return [_utente_senza_password(u) for u in utenti]


@router.put("/utenti/{idUtente}/stato")
def cambia_stato_utente(idUtente: int, db: Session = Depends(get_db)):
    utenti = ControllerOperatore.gestisciStatoUtente(db, idUtente)
    if utenti is None:
        raise HTTPException(status_code=404, detail="Utente non trovato")
    return [_utente_senza_password(u) for u in utenti]


@router.post("/zone/no-fine-corsa")
def inserisci_zona_no_fine_corsa(payload: ZonaNoFineCorsaRequest, db: Session = Depends(get_db)):
    try:
        punti = [{"lat": p.lat, "lon": p.lon} for p in payload.punti]
        zona = ControllerOperatore.inserisciZonaNoFineCorsa(db, punti)
    except ValueError as errore:
        raise HTTPException(status_code=400, detail=str(errore))
    return {"idZona": zona.idZona, "punti": zona.getPunti()}


@router.delete("/zone/no-fine-corsa/{idZona}")
def elimina_zona_no_fine_corsa(idZona: int, db: Session = Depends(get_db)):
    ok = ControllerOperatore.eliminaZonaNoFineCorsa(db, idZona)
    if not ok:
        raise HTTPException(status_code=404, detail="Zona non trovata")
    return {"esito": True}


@router.get("/operatore/mezzi")
def elenco_mezzi(db: Session = Depends(get_db)):
    mezzi = ControllerOperatore.gestisciMezzi(db)
    return model_list_to_dict(mezzi)


@router.post("/operatore/mezzi")
def aggiungi_mezzo(payload: MezzoRequest, db: Session = Depends(get_db)):
    mezzo = ControllerOperatore.aggiungiMezzo(
        db,
        payload.tipologia,
        payload.scadenzaOmologazione,
        payload.scadenzaAssicurazione,
        payload.scadenzaRevisione,
    )
    return model_to_dict(mezzo)


@router.put("/operatore/mezzi/{idMezzo}")
def modifica_mezzo(idMezzo: int, payload: ModificaMezzoRequest, db: Session = Depends(get_db)):
    ok = ControllerOperatore.modificaMezzo(db, idMezzo, **payload.model_dump(exclude_unset=True))
    if not ok:
        raise HTTPException(status_code=404, detail="Mezzo non trovato")
    return {"esito": True}


@router.put("/operatore/mezzi/{idMezzo}/blocco")
def blocca_sblocca_mezzo(idMezzo: int, db: Session = Depends(get_db)):
    ok = ControllerOperatore.bloccaSbloccaMezzo(db, idMezzo)
    if not ok:
        raise HTTPException(status_code=404, detail="Mezzo non trovato")
    return {"esito": True}


@router.delete("/operatore/mezzi/{idMezzo}")
def elimina_mezzo(idMezzo: int, db: Session = Depends(get_db)):
    ok = ControllerOperatore.eliminaMezzo(db, idMezzo)
    if not ok:
        raise HTTPException(status_code=404, detail="Mezzo non trovato")
    return {"esito": True}


@router.get("/report/zone-indisponibilita")
def report_zone_indisponibilita(tempo: float = 24 * 7, db: Session = Depends(get_db)):
    return ControllerOperatore.visualizzaZoneIndisponibilitaMezzi(db, tempo)


@router.get("/operatore/dashboard")
def dashboard_operatore(db: Session = Depends(get_db)):
    dashboard = ControllerOperatore.avviaDashboard(db)
    return {
        "flotta": model_list_to_dict(dashboard["flotta"]),
        "manutenzioniPianificate": model_list_to_dict(dashboard["manutenzioniPianificate"]),
        "segnalazioniAperte": model_list_to_dict(dashboard["segnalazioniAperte"]),
    }
