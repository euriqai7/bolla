// BOLLA — configurazione
// Incolla l'ID del foglio Google nella costante SHEET_ID.
const SHEET_ID = '1AAUzW-O2ADyPsUycir-CF1L-msPcDRpnTC7jBjcOntI';

// Sorgente dati del front-end.
// 'demo'  -> dati di esempio incorporati, funziona subito
// 'sheet' -> legge dal foglio Google pubblicato (richiede gviz / pubblicazione)
const DATA_MODE = 'demo';

const TABS = {
  intenti: 'INTENTI',
  match: 'MATCH',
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

// URL CSV pubblicato per un tab (serve che il foglio sia condiviso "chiunque con il link").
function gvizUrl(tab) {
  return 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(tab);
}
