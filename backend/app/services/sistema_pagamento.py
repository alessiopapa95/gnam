"""Stub di SistemaPagamento (servizio esterno, interfaccia IPagamento).

In sviluppo non si integra nessun gateway di pagamento reale: l'esito e'
sempre di successo, a meno che l'importo non sia valido.
"""
from app.services.interfacce import IPagamento


class SistemaPagamento(IPagamento):
    def processaPagamento(self, importo: float) -> bool:
        if importo is None or importo < 0:
            return False
        return True
