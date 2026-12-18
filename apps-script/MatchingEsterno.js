/**
 * BOLLA — match esterno.
 *
 * Quando un intento CERCO non trova nessun OFFRO interno sopra soglia,
 * cerca l'offerta fuori dalla community e registra il risultato su
 * MATCH_ESTERNI (append-only).
 *
 * Regola dura: le fonti esterne NON generano trust e NON generano crediti.
 * Il match esterno è un innesco per portare la realt\u00e0 dentro BOLLA,
 * non uno scambio. Il Trust Engine resta valido solo per gli scambi interni.
 *
 * La ricerca web vera richiede un servizio di ricerca configurato in
 * RICERCA_URL (Apps Script non ha un motore di ricerca nativo).
 * Senza di esso, la coda viene preparata ma non popolata: vedi
 * preparaRicercheEsterne() e registraMatchEsterni().
 */

var TAB_ESTERNI = 'MATCH_ESTERNI';

/**
 * Trova gli intenti CERCO rimasti senza match interno oltre la soglia
 * di attesa, e restituisce la coda delle ricerche da fare fuori.
 * Non scrive nulla: serve a far vedere cosa manca.
 */
function preparaRicercheEsterne() {
  var p = leggiParametri_();
  if (String(p['esterno.attivo']).toUpperCase() !== 'SI') {
    Logger.log('Match esterno disattivato in PARAMETRI');
    return [];
  }

  var giorniAttesa = p['esterno.soglia_giorni'] || 7;
  var cerco = leggiTab_('INTENTI').filter(function (i) {
    return i.tipo === 'CERCO' && i.stato === 'APERTO';
  });

  // Intenti che hanno gi\u00e0 almeno un match interno accettabile
  var coperti = {};
  leggiTab_('MATCH').forEach(function (m) { coperti[m.id_intento_cerco] = true; });

  // Intenti che hanno gi\u00e0 una ricerca esterna in corso
  var giaCercati = {};
  leggiTab_(TAB_ESTERNI).forEach(function (e) { giaCercati[e.id_intento_cerco] = true; });

  var coda = [];
  cerco.forEach(function (c) {
    if (coperti[c.id_intento]) return;
    if (giaCercati[c.id_intento]) return;

    var eta = etaGiorni_(c.timestamp);
    if (eta < giorniAttesa) return;

    coda.push({
      id_intento: c.id_intento,
      titolo: c.titolo,
      descrizione: c.descrizione,
      categoria: c.categoria,
      zona: c.zona,
      urgenza: c.urgenza,
      eta_giorni: eta,
      query: costruisciQuery_(c)
    });
  });

  Logger.log('Intenti scoperti da cercare fuori: ' + coda.length);
  return coda;
}

/** Query di ricerca esterna a partire dall'intento scoperto. */
function costruisciQuery_(c) {
  var parti = [String(c.categoria || ''), String(c.titolo || '')];
  if (c.zona) parti.push(String(c.zona));
  return parti.filter(function (s) { return s; }).join(' ').trim();
}

function etaGiorni_(timestamp) {
  if (!timestamp) return 999;
  var t = new Date(timestamp);
  if (isNaN(t.getTime())) return 999;
  return Math.floor((new Date() - t) / 86400000);
}

/**
 * Punteggio di un'offerta esterna rispetto a un intento CERCO.
 * Non usa trust n\u00e9 competenze verificate: fuori non esistono.
 * Pesato secondo i parametri esterno.* di PARAMETRI.
 */
function punteggioEsterno_(cerco, offerta, p) {
  var componenti = {};

  // Pertinenza: quante parole del titolo/descrizione cercata compaiono nell'offerta
  var parole = String(cerco.titolo + ' ' + cerco.descrizione)
    .toLowerCase().split(/[^a-z\u00e0-\u00ff]+/)
    .filter(function (w) { return w.length > 3; });
  var testoOfferta = String(offerta.titolo + ' ' + (offerta.descrizione || '')).toLowerCase();
  var trovate = parole.filter(function (w) { return testoOfferta.indexOf(w) >= 0; }).length;
  componenti.pertinenza = parole.length ? trovate / parole.length : 0;

  componenti.categoria = String(cerco.categoria).toLowerCase() === String(offerta.categoria || '').toLowerCase() ? 1 : 0;

  var km = Number(offerta.distanza_km);
  if (isNaN(km)) km = 99;
  var raggio = p['matching.raggio_km_default'] || 10;
  componenti.zona = Math.max(0, 1 - km / raggio);

  componenti.disponibilita = offerta.disponibilita === 'SI' ? 1 : 0.5;

  var score =
    componenti.pertinenza   * (p['esterno.peso_pertinenza']    || 0.40) +
    componenti.categoria     * (p['esterno.peso_categoria']     || 0.25) +
    componenti.zona          * (p['esterno.peso_zona']          || 0.25) +
    componenti.disponibilita * (p['esterno.peso_disponibilita'] || 0.10);

  return { score: score, km: km, componenti: componenti };
}

/**
 * Registra su MATCH_ESTERNI le offerte esterne trovate per un intento.
 * APPEND-ONLY. Applica la soglia e il tetto di risultati di PARAMETRI.
 *
 * offerte: array di { fonte_nome, fonte_url, titolo, descrizione, categoria,
 *                     zona_o_area, distanza_km, disponibilita }
 */
function registraMatchEsterni(idIntento, offerte) {
  var p = leggiParametri_();
  var soglia = p['esterno.score_minimo'] || 0.5;
  var tetto = p['esterno.max_risultati'] || 3;

  var cerco = leggiTab_('INTENTI').filter(function (i) { return i.id_intento === idIntento; })[0];
  if (!cerco) throw new Error('Intento non trovato: ' + idIntento);

  var sh = SpreadsheetApp.getActive().getSheetByName(TAB_ESTERNI);
  var righe = [];

  offerte.map(function (o) {
    var r = punteggioEsterno_(cerco, o, p);
    return { o: o, r: r };
  })
  .filter(function (x) { return x.r.score >= soglia; })
  .sort(function (a, b) { return b.r.score - a.r.score; })
  .slice(0, tetto)
  .forEach(function (x, idx) {
    var id = 'E' + Utilities.formatString('%05d', sh.getLastRow() + idx);
    // APPEND-ONLY
    righe.push([
      id, new Date().toISOString(), idIntento,
      x.o.fonte_nome || 'fonte esterna', x.o.fonte_url || '',
      x.o.titolo || '', x.o.descrizione || '', x.o.categoria || '',
      x.o.zona_o_area || '', Number(x.r.km.toFixed(2)),
      Number(x.r.score.toFixed(3)), 'PROPOSTO',
      JSON.stringify(x.r.componenti)
    ]);
  });

  if (righe.length) sh.getRange(sh.getLastRow() + 1, 1, righe.length, righe[0].length).setValues(righe);
  Logger.log('Match esterni registrati: ' + righe.length + ' per ' + idIntento);
  return righe.length;
}

/**
 * Innesco: un match esterno non \u00e8 uno scambio. Non genera trust
 * n\u00e9 crediti, e non pu\u00f2 essere chiuso da chiudiScambio().
 * Marca invece la fonte come candidata a entrare in BOLLA.
 */
function proponiRientroCommunity(idMatchEsterno) {
  var p = leggiParametri_();
  if (String(p['esterno.rientro_community']).toUpperCase() !== 'SI') {
    throw new Error('Rientro in community disattivato in PARAMETRI');
  }
  var e = leggiTab_(TAB_ESTERNI).filter(function (x) { return x.id_match_esterno === idMatchEsterno; })[0];
  if (!e) throw new Error('Match esterno non trovato: ' + idMatchEsterno);
  return {
    messaggio: 'Contatta ' + (e.fonte_nome || 'la fonte esterna') + ' e proponile di pubblicare un OFFRO in BOLLA.',
    fonte_url: e.fonte_url,
    titolo_offerta: e.titolo_offerta,
    // NOTA: nessuna scrittura su MOVIMENTI_TRUST o MOVIMENTI_CREDITI.
    // Il match esterno resta fuori dal Trust Engine e dal wallet.
    trust: 0,
    crediti: 0
  };
}

/**
 * Ricerca web.
 * Apps Script non ha un motore di ricerca: la funzione va collegata a un
 * servizio esterno (es. una Web App, un'API di ricerca) configurato qui.
 * Senza RICERCA_URL la coda resta in attesa e nulla viene inventato.
 */
var RICERCA_URL = '';

function cercaOfferteEsterne_(query) {
  if (!RICERCA_URL) {
    Logger.log('RICERCA_URL non configurato: nessuna ricerca eseguita per "' + query + '"');
    return [];
  }
  var res = UrlFetchApp.fetch(RICERCA_URL + encodeURIComponent(query), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) {
    Logger.log('Ricerca fallita (' + res.getResponseCode() + ') per "' + query + '"');
    return [];
  }
  return JSON.parse(res.getContentText());
}

/** Job periodico: cerca fuori per ogni intento scoperto e registra i risultati. */
function eseguiMatchEsterni() {
  var coda = preparaRicercheEsterne();
  var totale = 0;
  coda.forEach(function (item) {
    var offerte = cercaOfferteEsterne_(item.query);
    if (offerte.length) totale += registraMatchEsterni(item.id_intento, offerte);
  });
  Logger.log('Match esterni totali registrati: ' + totale);
  return totale;
}
