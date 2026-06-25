"""Web Server (FastAPI): punto di ingresso del backend GNAM.

Riceve le richieste HTTP dai tre client (ViewUtente, ViewOperatore, ViewPA),
le valida superficialmente e le instrada al Controller competente. Non
contiene logica di business.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.persistenza.db import crea_tabelle
from app.webserver import (
    routes_auth,
    routes_flotta,
    routes_prenotazioni,
    routes_corse,
    routes_assistenza,
    routes_operatore,
    routes_pa,
    routes_telemetria,
    routes_dev,
)

app = FastAPI(title="GNAM API", description="Piattaforma di mobilita' condivisa di Zootropolis")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def avvia_persistenza():
    crea_tabelle()


@app.get("/")
def root():
    return {"servizio": "GNAM", "stato": "attivo"}


app.include_router(routes_auth.router, tags=["Account"])
app.include_router(routes_flotta.router, tags=["Flotta"])
app.include_router(routes_prenotazioni.router, tags=["Prenotazioni"])
app.include_router(routes_corse.router, tags=["Corse"])
app.include_router(routes_assistenza.router, tags=["Assistenza"])
app.include_router(routes_operatore.router, tags=["Operatore"])
app.include_router(routes_pa.router, tags=["PA"])
app.include_router(routes_telemetria.router, tags=["Telemetria"])
app.include_router(routes_dev.router, tags=["Dev"])
