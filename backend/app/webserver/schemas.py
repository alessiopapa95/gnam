"""Schemi Pydantic per la validazione di base delle richieste HTTP.

Il Web Server valida solo la forma dei dati in ingresso; la logica resta
nei Controller.
"""
from datetime import datetime

from pydantic import BaseModel


class LoginRequest(BaseModel):
    email: str
    password: str


class RegistrazioneRequest(BaseModel):
    nome: str
    email: str
    password: str


class PrenotazioneRequest(BaseModel):
    idUtente: int
    idMezzo: int


class CorsaRequest(BaseModel):
    idUtente: int
    idMezzo: int


class PagamentoRequest(BaseModel):
    tipo: str = "carta"
    importo: float | None = None


class PromozioneRequest(BaseModel):
    importoBase: float
    codicePromo: str


class SegnalazioneRequest(BaseModel):
    idMezzo: int
    tipologiaGuasto: str
    descrizione: str = ""


class ManutenzioneRequest(BaseModel):
    idMezzo: int
    tipo: str
    data: datetime
    descrizione: str | None = None


class ModificaManutenzioneRequest(BaseModel):
    idMezzo: int | None = None
    tipo: str | None = None
    data: datetime | None = None
    descrizione: str | None = None
    stato: str | None = None


class PuntoCoordinata(BaseModel):
    lat: float
    lon: float


class ZonaNoFineCorsaRequest(BaseModel):
    punti: list[PuntoCoordinata]


class MezzoRequest(BaseModel):
    # Posizione e carica non sono inseribili dall'Operatore: arrivano dal
    # ServizioGeolocalizzazione (black box esterna). Un mezzo appena
    # aggiunto parte da un deposito predefinito con carica piena.
    tipologia: str
    scadenzaOmologazione: datetime | None = None
    scadenzaAssicurazione: datetime | None = None
    scadenzaRevisione: datetime | None = None


class ModificaMezzoRequest(BaseModel):
    tipologia: str | None = None
    stato: str | None = None
    scadenzaOmologazione: datetime | None = None
    scadenzaAssicurazione: datetime | None = None
    scadenzaRevisione: datetime | None = None


class PosizioneMezzo(BaseModel):
    idMezzo: int
    latitudine: float
    longitudine: float
    stato: str | None = None


class TelemetriaRequest(BaseModel):
    posizioni: list[PosizioneMezzo]
