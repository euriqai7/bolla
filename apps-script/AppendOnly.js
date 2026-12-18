/**
 * BOLLA — scritture append-only su Trust Engine e Crediti di comunità.
 *
 * Regola dura: questi due tab ricevono SOLO nuove righe. Mai setValue,
 * mai setValues su righe esistenti, mai deleteRow. Il saldo non è mai
 * memorizzato: è sempre ricalcolato con SUM sui movimenti.
 */

var TAB_TRUST = 'MOVIMENTI_TRUST';
var TAB_CREDITI = 'MOVIMENTI_CREDITI';

function registraMovimentoTrust(idProfiloSorgente, idProfiloDestinatario, idScambio, delta, motivo, regola, operatore) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB_TRUST);
  var id = 'T' + Utilities.formatString('%05d', sh.getLastRow());
  // APPEND-ONLY
  sh.appendRow([
    id, new Date().toISOString(), idProfiloSorgente, idProfiloDestinatario,
    idScambio || '', Number(delta), motivo, regola, operatore || 'SYSTEM', ''
  ]);
  return id;
}

function registraMovimentoCrediti(idProfilo, idScambio, delta, causale) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB_CREDITI);
  var p = leggiParametri_();
  var tetto = p['crediti.tetto_negativo'] || -50;
  if (saldoCrediti(idProfilo) + Number(delta) < tetto) {
    throw new Error('Tetto crediti negativo superato per ' + idProfilo);
  }
  var id = 'K' + Utilities.formatString('%05d', sh.getLastRow());
  // APPEND-ONLY
  sh.appendRow([
    id, new Date().toISOString(), idProfilo, idScambio || '',
    Number(delta), causale, 'REGISTRATO', ''
  ]);
  return id;
}

/** Il saldo è sempre derivato: SUM sui movimenti, mai un valore memorizzato. */
function saldoCrediti(idProfilo) {
  return leggiTab_(TAB_CREDITI)
    .filter(function (m) { return m.id_profilo === idProfilo; })
    .reduce(function (s, m) { return s + Number(m.delta_crediti || 0); }, 0);
}

/** Livello di fiducia derivato dai movimenti di trust. */
function livelloTrust(idProfilo) {
  return leggiTab_(TAB_TRUST)
    .filter(function (m) { return m.id_profilo_destinatario === idProfilo; })
    .reduce(function (s, m) { return s + Number(m.delta_trust || 0); }, 0);
}

/**
 * Chiusura di uno scambio: verifica la doppia conferma, poi scrive
 * (solo in append) i movimenti di trust e crediti. Idempotente sull'id_scambio.
 */
function chiudiScambio(idScambio) {
  var p = leggiParametri_();
  var sc = leggiTab_('SCAMBI').filter(function (s) { return s.id_scambio === idScambio; })[0];
  if (!sc) throw new Error('Scambio non trovato: ' + idScambio);
  if (sc.conferma_esecutore !== 'SI' || sc.conferma_beneficiario !== 'SI') {
    throw new Error('Doppia conferma mancante per ' + idScambio);
  }
  var gia = leggiTab_(TAB_TRUST).some(function (m) { return m.id_scambio === idScambio; });
  if (gia) return 'già registrato';

  var deltaTrust = p['trust.delta_scambio_completato'] || 2;
  registraMovimentoTrust('SISTEMA', sc.id_esecutore, idScambio, deltaTrust,
    'Scambio completato con doppia conferma', 'trust.delta_scambio_completato', 'SYSTEM');

  // Il beneficiario paga in crediti il valore dello scambio; l'esecutore li incassa.
  var valore = Number(sc.valore_crediti || 0);
  if (valore > 0) {
    registraMovimentoCrediti(sc.id_beneficiario, idScambio, -valore, 'Scambio completato');
    registraMovimentoCrediti(sc.id_esecutore, idScambio, valore, 'Scambio completato');
  }
  return 'registrato';
}
