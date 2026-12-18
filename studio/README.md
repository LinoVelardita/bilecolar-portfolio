# bilecolar — Sanity Studio

Pannello per modificare i contenuti di [www.bilecolar.com](https://www.bilecolar.com) senza toccare il codice.

- **Progetto Sanity:** `1f99tgsv` · **dataset:** `production` (pubblico: il sito legge i contenuti pubblicati senza token)
- **Contenuti gestiti:** Works (Acousmatic, A/V, Installations, Release), Agenda, Bio
- Il sito (`js/sanity.js`) legge da Sanity. Se Sanity non risponde, mostra i contenuti di riserva già presenti nel codice.

## Sicurezza

- Lo Studio **non usa token**: ogni persona entra con il proprio account Sanity.
- **Non mettere mai token API** (`sk…`) in questa repo: è pubblica. Il dataset è pubblico in lettura e il sito non ha bisogno di token.

## Sviluppatore: deploy dello Studio

Lo Studio è pubblicato su **https://bilecolar.sanity.studio** (`appId` già impostato in `sanity.cli.js`).

Si aggiorna da solo alle nuove versioni di Sanity (`autoUpdates`). Va ripubblicato solo se cambi lo schema o la configurazione in `studio/`. Serve Node.js 22.21 o più recente:

```bash
cd studio
npm install
npx sanity login
npm run deploy
```

Per provarlo in locale: `npm run dev` → http://localhost:3333

## Sviluppatore: collegare il sito pubblicato

In [sanity.io/manage](https://www.sanity.io/manage) → progetto *Bilecolar Portfolio* → **API → CORS origins** aggiungi, **senza** "Allow credentials":

- `https://www.bilecolar.com`

Senza questa origine il browser blocca le richieste a Sanity e il sito mostra i contenuti di riserva del codice.

## Sviluppatore: invitare il cliente

[sanity.io/manage](https://www.sanity.io/manage) → progetto → **Members → Invite members** → email del cliente.

Sul piano **Free** gli utenti possono essere solo *Administrator* o *Viewer* (Viewer non può modificare): per poter modificare i contenuti il cliente deve essere *Administrator*. Il ruolo *Editor* (solo contenuti) richiede il piano Growth.

## Guida per il cliente

Apri lo Studio (https://bilecolar.sanity.studio) ed entra con l'account con cui sei stato invitato.
Ogni modifica va salvata con **Pubblica** (in basso a destra); il sito si aggiorna entro circa un minuto.

**Aggiungere un work**
1. *Works* → scegli la sezione (*Acousmatic*, *A/V*, *Installations* o *Release*) → icona **+** (la sezione è già impostata).
2. Compila *Titolo*, *Anno*, *Copertina*, *Descrizione*, *Link al lavoro*.
3. Scheda *Credits*: Title, Author, Year, Duration (le righe vuote non compaiono). In *Altri credits* puoi aggiungere righe extra (es. "Audio specs" → "stereo").
4. Scheda *Presented at*: una riga per ogni presentazione, nell'ordine in cui devono comparire.
5. **Pubblica**. I lavori sono ordinati per anno, dal più recente.

**Agenda**
- *Agenda* → **+** → scrivi la *Data* come GG/MM/AAAA (es. 13/11/2026), poi il *Testo* (es. "Noise//e, Milano (IT), I'm learning…, screening").
- Data non ancora fissata: scrivi **UPCOMING** (maiuscole o minuscole) al posto della data, poi scegli l'**Anno** nel campo che compare sotto. L'evento appare in cima a quell'anno come "UPCOMING • …"; se l'anno non ha altri eventi, viene aggiunto all'agenda. Quando la data è decisa, sostituisci UPCOMING con la data.
- Per un link: seleziona la parola → icona della catena → incolla l'URL.
- Eventi su più giorni: compila *Data mostrata* (es. "16-17/05").
- L'anno e l'ordine sono automatici (più eventi UPCOMING nello stesso anno restano nell'ordine in cui li hai creati). Per togliere un evento: apri l'evento → menu **⋯** → **Elimina**.

**Bio**
- *Bio* → modifica testo e/o foto → **Pubblica**.
