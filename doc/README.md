# GNAM — Guida all'avvio del progetto

Questa guida spiega, passo per passo, come avviare l'intero progetto GNAM
partendo dalla sola cartella `Gnam/` (senza bisogno di configurare nient'altro).
Il progetto è composto da **un backend** e **quattro applicazioni client**,
che vanno avviate ciascuna nel proprio terminale (restano tutte aperte
contemporaneamente mentre si usa il sistema).

```
Gnam/
├── backend/             Server FastAPI (deve essere SEMPRE il primo ad essere avviato)
├── client-utente/       App mobile dell'Utente (React Native / Expo)
├── client-operatore/    Dashboard web dell'Operatore del Servizio (React)
├── client-pa/           Dashboard web della Pubblica Amministrazione (React)
└── tracciabilita/       Sito interattivo con la matrice di tracciabilità requisiti → codice
```

## Cosa serve installato sul computer

- **Python 3.10 o superiore** (verificabile con `python3 --version`)
- **Node.js 18 o superiore** e **npm** (verificabile con `node --version`)

Nessun altro software è necessario. Non serve un database esterno (si usa
SQLite, un singolo file) né un account su servizi esterni.

> Tutti i comandi qui sotto vanno eseguiti da Terminale (macOS) o Prompt dei
> comandi/PowerShell (Windows), partendo dalla cartella `Gnam/` che hai
> ricevuto.

---

## 1. Avviare il backend (obbligatorio, va fatto per primo)

Apri un terminale e:

```bash
cd Gnam/backend
python3 -m venv venv
source venv/bin/activate        # su Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Se tutto va bene, l'ultima riga stampata è simile a:

```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

**Lascia questo terminale aperto**: è il server che tutte le app useranno.
Per verificare che funzioni, apri nel browser:

- `http://localhost:8000` → deve rispondere `{"servizio":"GNAM","stato":"attivo"}`
- `http://localhost:8000/docs` → documentazione interattiva di tutti gli endpoint REST (puoi anche provarli direttamente da qui)

Il database (con utenti, mezzi, corse e tutti i dati di esempio già pronti)
viene creato e popolato automaticamente al primo accesso da uno dei client —
non serve nessun comando aggiuntivo.

---

## 2. Avviare i client web (Operatore e Pubblica Amministrazione)

Sono due semplici applicazioni React. Per ciascuna, apri **un nuovo terminale**
(il backend deve restare attivo nell'altro):

### Dashboard Operatore del Servizio

```bash
cd Gnam/client-operatore
npm install
npm run dev -- --port 5174
```

Apri `http://localhost:5174` nel browser.

### Dashboard Pubblica Amministrazione

```bash
cd Gnam/client-pa
npm install
npm run dev -- --port 5175
```

Apri `http://localhost:5175` nel browser.

---

## 3. Avviare l'app Utente (mobile)

L'app è scritta con React Native, ma per provarla **non è necessario un
telefono**: esiste una versione "web" identica nelle funzionalità, comoda da
testare direttamente nel browser.

```bash
cd Gnam/client-utente
npm install
npm run web
```

Si apre automaticamente `http://localhost:8081` nel browser (se non si apre da
solo, vai tu a quell'indirizzo).

> **Nota sulla mappa**: nella versione web, la mappa della schermata "Esplora"
> è sostituita da un elenco testuale dei mezzi (la libreria di mappe usata,
> `react-native-maps`, funziona solo su iOS/Android reali). Tutte le altre
> funzionalità sono identiche.

### (Opzionale) Provare l'app su un telefono vero

Se si vuole vedere la mappa vera e propria:

1. Installa l'app **Expo Go** dall'App Store / Google Play sul telefono.
2. Assicurati che il telefono sia collegato alla **stessa rete Wi-Fi** del computer.
3. Esegui `npm start` invece di `npm run web` dentro `client-utente/`.
4. Scansiona il codice QR mostrato nel terminale con la fotocamera del telefono (iOS) o con l'app Expo Go (Android).

L'app rileva automaticamente l'indirizzo del computer sulla rete: non serve
configurare nulla a mano.

---

## 4. Credenziali di accesso

Il database viene popolato automaticamente con utenti di prova. La password è
sempre **`password123`**:

| Ruolo | App da usare | Email |
|---|---|---|
| Utente | client-utente | `alessio.papa@zootropolis.city` |
| Operatore del Servizio | client-operatore | `judy.hopps@gnam.city` |
| Pubblica Amministrazione | client-pa | `sindaco@zootropolis.city` |

Le credenziali sono già precompilate nei rispettivi form di accesso: basta
premere "Accedi".

> **Nota**: ad ogni login dall'app Utente, il database viene automaticamente
> svuotato e ripopolato con dati freschi (mezzi, corse, segnalazioni di
> esempio...). È una funzionalità voluta, pensata per garantire che ogni prova
> parta sempre da una situazione pulita e coerente — non è un errore se i dati
> cambiano leggermente (es. date relative a "oggi") ogni volta che si accede.

---

## 5. Sito di tracciabilità requisiti → codice (extra)

È un sito a parte, pensato per la presentazione: permette di selezionare un
requisito e vedere, in un unico colpo d'occhio, il caso d'uso corrispondente,
le classi coinvolte, il diagramma di sequenza reale e il punto esatto del
codice in cui è implementato. **Non richiede il backend acceso.**

```bash
cd Gnam/tracciabilita
npm install
npm run dev -- --port 5176
```

Apri `http://localhost:5176` nel browser.

---

## Riepilogo: cosa apre cosa

| Terminale | Comando | Indirizzo da aprire |
|---|---|---|
| 1 (backend) | `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000` | `http://localhost:8000/docs` |
| 2 | `npm run dev -- --port 5174` (in `client-operatore/`) | `http://localhost:5174` |
| 3 | `npm run dev -- --port 5175` (in `client-pa/`) | `http://localhost:5175` |
| 4 | `npm run web` (in `client-utente/`) | `http://localhost:8081` |
| 5 (extra) | `npm run dev -- --port 5176` (in `tracciabilita/`) | `http://localhost:5176` |

I terminali 2-5 richiedono che il terminale 1 (backend) resti sempre acceso.

---

## Problemi comuni

- **"Address already in use" / porta occupata**: un'altra istanza è già in
  esecuzione su quella porta. Chiudi il terminale precedente, oppure scegli un
  altro numero di porta nel comando (es. `--port 5180`) e usa quello
  nell'indirizzo del browser.
- **Il client mostra "Errore di rete" o resta su "Attendere..."**: il backend
  (terminale 1) non è acceso, oppure è stato chiuso. Torna al terminale 1 e
  controlla che mostri ancora `Uvicorn running on...`.
- **Per ripartire da zero**: basta fermare il backend (`Ctrl+C` nel terminale
  1) ed eliminare il file `Gnam/backend/gnam.db`, poi riavviarlo: il database
  viene ricreato automaticamente.
