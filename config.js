// BOLLA — configurazione

// ID del foglio "BOLLA — Backend Community"
const SHEET_ID = '1AAUzW-O2ADyPsUycir-CF1L-msPcDRpnTC7jBjcOntI';

// Sorgente dati del front-end.
// 'demo'  -> dati di esempio incorporati in app.js
// 'sheet' -> legge i tab del foglio Google condiviso "chiunque con il link"
const DATA_MODE = 'sheet';

// Nome di ogni tab del foglio.
const TABS = {
  intenti: 'INTENTI',
  match: 'MATCH',
  matchEsterni: 'MATCH_ESTERNI',
  scambi: 'SCAMBI',
  profili: 'PROFILI',
  competenze: 'COMPETENZE',
  segnalazioni: 'SEGNALAZIONI',
  progetti: 'PROGETTI',
  comunita: 'COMUNITA',
  zone: 'ZONE',
  badge: 'BADGE',
  movTrust: 'MOVIMENTI_TRUST',
  movCrediti: 'MOVIMENTI_CREDITI',
  parametri: 'PARAMETRI',
};

// URL CSV (gviz) di un tab del foglio.
function gvizUrl(tab) {
  return 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
    '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(tab);
}

// Converte il CSV di un tab in array di oggetti {colonna: valore}.
function parseCsv(text) {
  const righe = [];
  let campo = '', riga = [], dentroVirgolette = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (dentroVirgolette) {
      if (c === '"') {
        if (text[i + 1] === '"') { campo += '"'; i++; }
        else dentroVirgolette = false;
      } else campo += c;
    } else if (c === '"') {
      dentroVirgolette = true;
    } else if (c === ',') {
      riga.push(campo); campo = '';
    } else if (c === '\n') {
      riga.push(campo); righe.push(riga); riga = []; campo = '';
    } else if (c !== '\r') {
      campo += c;
    }
  }
  if (campo !== '' || riga.length) { riga.push(campo); righe.push(riga); }
  if (!righe.length) return [];

  const intestazioni = righe.shift().map(h => h.trim());
  return righe
    .filter(r => r.some(v => String(v).trim() !== ''))
    .map(r => {
      const o = {};
      intestazioni.forEach((h, i) => {
        o[h] = r[i] === undefined ? '' : String(r[i]).trim();
      });
      return o;
    });
}

// Legge tutti i tab e restituisce un oggetto con le chiavi di DEMO.
async function caricaDalFoglio() {
  const chiavi = Object.keys(TABS);
  const risultati = await Promise.all(chiavi.map(async k => {
    try {
      const res = await fetch(gvizUrl(TABS[k]), { cache: 'no-store' });
      if (!res.ok) return [k, []];
      return [k, parseCsv(await res.text())];
    } catch (e) {
      console.warn('BOLLA: lettura fallita per ' + TABS[k], e);
      return [k, []];
    }
  }));
  const dati = {};
  risultati.forEach(([k, v]) => dati[k] = v);
  return dati;
}
