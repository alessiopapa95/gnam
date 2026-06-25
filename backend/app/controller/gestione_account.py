"""Modulo funzionale GestioneAccount: registrazione, login, FAQ, contatti."""
from datetime import date

from sqlalchemy.orm import Session

from app.model.utente import Utente
from app.model.faq import FAQ
from app.model.contatti_servizio import ContattiServizio


class GestioneAccount:
    @staticmethod
    def validaDati(nome: str, email: str, password: str) -> bool:
        return bool(nome) and "@" in (email or "") and len(password or "") >= 6

    @staticmethod
    def registraUtente(db: Session, nome: str, email: str, password: str, ruolo: str = "utente") -> Utente:
        if not GestioneAccount.validaDati(nome, email, password):
            raise ValueError("Dati di registrazione non validi")
        if Utente.esisteEmail(db, email):
            raise ValueError("Email gia' registrata")
        utente = Utente(nome=nome, email=email, password=password,
                         accountAttivo=True, dataRegistrazione=date.today(), ruolo=ruolo)
        utente.salva(db)
        return utente

    @staticmethod
    def verificaCredenziali(db: Session, email: str, password: str) -> Utente | None:
        return Utente.validaCredenziali(db, email, password)

    @staticmethod
    def getFAQ(db: Session) -> list[FAQ]:
        return FAQ.getFAQ(db)

    @staticmethod
    def getContatti(db: Session) -> ContattiServizio | None:
        return ContattiServizio.getContatti(db)

    @staticmethod
    def getUtenti(db: Session) -> list[Utente]:
        return Utente.getUtenti(db)

    @staticmethod
    def modificaStatoUtente(db: Session, idUtente: int) -> bool | None:
        """OS-05: sospende o riattiva l'account in base allo stato attuale."""
        utente = db.query(Utente).filter(Utente.idUtente == idUtente).first()
        if not utente:
            return None
        utente.cambiaStato(db, not utente.accountAttivo)
        return utente.accountAttivo
