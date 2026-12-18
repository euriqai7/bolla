# BOLLA

Piattaforma di economia collaborativa e scambio locale: beni, servizi e competenze.
Matching intelligente, Trust Engine, crediti di comunità, logistica di prossimità.

## Stack

- **Dati**: Google Sheets (foglio `BOLLA — Backend Community`)
- **Automazioni**: Google Apps Script (`apps-script/`)
- **Front-end**: `index.html` + `app.js` + `styles.css`, mappa con Leaflet/OpenStreetMap
- **Hosting**: GitHub Pages

## Foglio dati

URL: https://docs.google.com/spreadsheets/d/1AAUzW-O2ADyPsUycir-CF1L-msPcDRpnTC7jBjcOntI/edit

Le schermate leggono `SHEET_CSV` (vedi `config.js`) — l'ID del foglio va incollato lì.

## Vincoli rispettati

- **Append-only**: `MOVIMENTI_TRUST` e `MOVIMENTI_CREDITI` ricevono solo nuove righe (`appendRow`), mai modifiche. Il saldo è calcolato con `SUM`, non memorizzato.
- **Matching**: motore dedicato (`apps-script/Matching.js`) che legge `INTENTI` e scrive su `MATCH`. Nessuna tabella legacy.
- **Segnalazioni e mediazioni**: `SEGNALAZIONI` con stato e parametri da `PARAMETRI`.
- **Parametri configurabili**: tutti i pesi e le soglie stanno su `PARAMETRI`.

## Avvio locale

Apri `index.html` nel browser. Senza configurazione usa dati demo incorporati.

## Pubblicazione

Impostazioni del repo → Pages → Branch `main`, cartella `/ (root)`.
