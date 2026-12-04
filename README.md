# App NASA — Foto del Giorno (APOD) con Traduzione

Applicazione web composta da un frontend **Angular 17** e un backend proxy **Node.js / Express** che mostra la *Astronomy Picture of the Day* (APOD) della NASA e ne traduce la spiegazione in italiano.

## Funzionalità

- Recupero dell'immagine o video del giorno tramite l'API NASA APOD (`GET /nasa-image`), con fallback locale in caso di errore o timeout.
- Traduzione automatica della descrizione in italiano (`POST /translate`) tramite **DeepL API Free** se configurata, oppure fallback automatico su **MyMemory API** (nessuna API key richiesta).
- Effetto particelle animato in background con `particles.js` e layout stilizzato con Tailwind CSS.

## Prerequisiti

- [Node.js](https://nodejs.org/) (v18 o superiore consigliata) e `npm`

## Installazione

```bash
npm install
```

## Configurazione (opzionale)

Il progetto funziona **anche senza file `.env`**:
- `PORT` usa il valore predefinito `3000`
- `NASA_API_KEY` usa `DEMO_KEY` (con i relativi rate limit della demo key NASA)
- In assenza di `DEEPL_AUTH_KEY`, il backend utilizza automaticamente **MyMemory** per tradurre il testo

Se vuoi usare le tue API key personali, copia `.env.example` in `.env` e inserisci i valori desiderati:

```bash
cp .env.example .env
```

Variabili supportate in `.env`:

| Variabile | Obbligatoria | Default / Fallback | Descrizione |
| --- | --- | --- | --- |
| `PORT` | No | `3000` | Porta su cui resta in ascolto Express |
| `NASA_API_KEY` | No | `DEMO_KEY` | Chiave API NASA ([api.nasa.gov](https://api.nasa.gov/)) |
| `DEEPL_AUTH_KEY` | No | Fallback su MyMemory | Chiave API DeepL Free ([deepl.com](https://www.deepl.com/pro-api)) |

> Non committare mai il file `.env`: è già escluso in `.gitignore`.

## Avvio in locale

Avvia il backend Express (porta `3000`) e il frontend Angular (porta `4200`) in due terminali separati:

1. **Backend:**
   ```bash
   npm run server
   ```

2. **Frontend:**
   ```bash
   npm start
   ```

Apri quindi il browser su `http://localhost:4200`.

## Endpoint del backend (`server.js`)

- `GET /nasa-image`: interroga `https://api.nasa.gov/planetary/apod` e restituisce i dati APOD (o un dato di fallback locale se non raggiungibile).
- `POST /translate`: accetta `{ "text": "...", "target_lang": "IT" }` e restituisce `{ "translations": [{ "text": "..." }] }`.

> Nota: il server Express accetta richieste CORS da `http://localhost:4200` e il frontend punta a `http://localhost:3000`.

## Build e Test

- Build di produzione Angular:
  ```bash
  npm run build
  ```
- Test unitari Angular (Karma / Jasmine):
  ```bash
  npm test
  ```
