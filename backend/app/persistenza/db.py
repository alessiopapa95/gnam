"""Configurazione della persistenza (IPersistenza): engine SQLAlchemy e sessione.

In sviluppo si usa SQLite, in produzione e' previsto PostgreSQL: basta
cambiare DATABASE_URL, il resto del codice (Model) non cambia.
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = os.environ.get("GNAM_DATABASE_URL", "sqlite:///./gnam.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def crea_tabelle():
    from app.model import (  # noqa: F401
        utente, mezzo, prenotazione, corsa, tariffa, manutenzione,
        segnalazione, promozione, evento_telemetria, zona_urbana,
        zona_no_fine_corsa, faq, contatti_servizio, badge, statistica,
        coordinate,
    )
    Base.metadata.create_all(bind=engine)
