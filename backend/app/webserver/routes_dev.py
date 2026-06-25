"""Endpoint di SOLO sviluppo/test, non parte delle specifiche IWebServer.

Permette al client di richiedere un reset completo del database a uno stato
pulito (utile durante lo sviluppo per ripartire sempre da zero a ogni
login). Da rimuovere prima di un eventuale deploy in produzione.
"""
from fastapi import APIRouter

from app.persistenza.seed import reset_e_popola

router = APIRouter()


@router.post("/dev/reset-demo")
def reset_demo():
    reset_e_popola()
    return {"esito": True}
