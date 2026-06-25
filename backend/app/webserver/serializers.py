"""Funzioni di utilita' per serializzare le entita' del Model in JSON."""
from sqlalchemy import inspect


def model_to_dict(obj) -> dict:
    if obj is None:
        return None
    mapper = inspect(obj).mapper
    risultato = {}
    for colonna in mapper.columns:
        valore = getattr(obj, colonna.key)
        if hasattr(valore, "isoformat"):
            valore = valore.isoformat()
        risultato[colonna.key] = valore
    return risultato


def model_list_to_dict(oggetti: list) -> list[dict]:
    return [model_to_dict(o) for o in oggetti]
