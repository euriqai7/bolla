/**
 * BOLLA — motore di matching (Google Apps Script)
 *
 * Legge INTENTI, calcola la compatibilità tra un CERCO e un OFFRO
 * e scrive i risultati su MATCH. Non tocca nessuna tabella legacy.
 * I pesi e le soglie arrivano dal tab PARAMETRI.
 */

function leggiParametri_() {
  const sh = SpreadsheetApp.getActive().getSheetByName('PARAMETRI');
  const righe = sh.getDataRange().getValues().slice(1);
  const p = {};
  righe.forEach(r => { if (r[0]) p[String(r[0])] = Number(r[1]); });
  return p;
}

function leggiTab_(nome) {
  const sh = SpreadsheetApp.getActive().getSheetByName(nome);
  if (!sh) throw new Error('Tab mancante: ' + nome);
  const valori = sh.getDataRange().getValues();
  const intestazioni = valori.shift();
  return valori.filter(r => r[0] !== '').map(r => {
    const o = {};
    intestazioni.forEach((h, i) => o[h] = r[i]);
    return o;
  });
}

function distanzaKm_(a, b) {
  const R = 6371, t = Math.PI / 180;
  const dLat = (b.lat - a.lat) * t, dLng = (b.lng - a.lng) * t;
  const x = Math.sin(dLat / 2) ** 2 +
            Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/**
 * Punteggio di compatibilità tra un intento CERCO e un intento OFFRO.
 * Ogni componente è normalizzato 0..1 e pesato secondo PARAMETRI.
 */
function punteggio_(cerco, offro, profiloOffro, p) {
  const componenti = {};

  componenti.categoria = (cerco.categoria === offro.categoria) ? 1 : 0;

  const zonaCerco = zonaDi_(cerco.zona);
  const zonaOffro = zonaDi_(offro.zona);
  let km = 99;
  if (zonaCerco && zonaOffro) {
    km = distanzaKm_(zonaCerco, zonaOffro);
    const raggio = p['matching.raggio_km_default'] || 10;
    componenti.zona = Math.max(0, 1 - km / raggio);
  } else {
    componenti.zona = 0;
  }

  const trustMax = 40;
  componenti.trust = Math.min(1, (Number(profiloOffro.livello_trust) || 0) / trustMax);

  const urgenzaPeso = { 'ALTA': 1, 'MEDIA': 0.6, 'BASSA': 0.3 };
  componenti.urgenza = urgenzaPeso[cerco.urgenza] || 0.5;

  const competenze = leggiTab_('COMPETENZE').some(c =>
    c.id_profilo === offro.id_profilo && c.verificata_da !== '' &&
    String(cerco.titolo + ' ' + cerco.descrizione)
      .toLowerCase()
      .indexOf(String(c.nome_competenza).toLowerCase()) >= 0);
  componenti.competenze = competenze ? 1 : 0.4;

  const score =
    componenti.categoria * (p['matching.peso_categoria'] || 0.35) +
    componenti.zona      * (p['matching.peso_zona']      || 0.25) +
    componenti.trust     * (p['matching.peso_trust']     || 0.20) +
    componenti.urgenza   * (p['matching.peso_urgenza']   || 0.10) +
    componenti.competenze* (p['matching.peso_competenze']|| 0.10);

  return { score: score, km: km, componenti: componenti };
}

function zonaDi_(nome) {
  if (!zonaDi_.cache) {
    zonaDi_.cache = {};
    leggiTab_('ZONE').forEach(z => zonaDi_.cache[z.nome_zona] = z);
  }
  return zonaDi_.cache[nome];
}

/**
 * Genera i match per tutti gli intenti aperti e li registra su MATCH (append).
 * Da collegare a un trigger temporale (es. ogni ora).
 */
function generaMatch() {
  const p = leggiParametri_();
  const soglia = p['matching.score_minimo'] || 0.6;
  const intenti = leggiTab_('INTENTI').filter(i => i.stato === 'APERTO');
  const profili = {};
  leggiTab_('PROFILI').forEach(pr => profili[pr.id_profilo] = pr);

  const cerco = intenti.filter(i => i.tipo === 'CERCO');
  const offro = intenti.filter(i => i.tipo === 'OFFRO');
  const esistenti = {};
  leggiTab_('MATCH').forEach(m => esistenti[m.id_intento_cerco + '|' + m.id_intento_offro] = true);

  const sh = SpreadsheetApp.getActive().getSheetByName('MATCH');
  const nuove = [];
  let n = 0;

  cerco.forEach(c => {
    offro.forEach(o => {
      if (esistenti[c.id_intento + '|' + o.id_intento]) return;
      const profiloOffro = profili[o.id_profilo] || {};
      const r = punteggio_(c, o, profiloOffro, p);
      if (r.score < soglia) return;

      n++;
      const id = 'M' + Utilities.formatString('%05d', sh.getLastRow() + n);
      nuove.push([
        id, new Date().toISOString(), c.id_intento, o.id_intento,
        Number(r.score.toFixed(3)), Number(r.km.toFixed(2)),
        stimaTtmOre_(r.score, c, p),
        JSON.stringify(p),
        'PROPOSTO',
        JSON.stringify(r.componenti)
      ]);
    });
  });

  // APPEND-ONLY: solo aggiunta di righe, mai modifica di righe esistenti.
  if (nuove.length) sh.getRange(sh.getLastRow() + 1, 1, nuove.length, nuove[0].length).setValues(nuove);
  Logger.log('Match generati: ' + nuove.length);
  return nuove.length;
}

function stimaTtmOre_(score, cerco, p) {
  const base = p['scambi.ttm_ore_max'] || 168;
  const fattoreUrgenza = cerco.urgenza === 'ALTA' ? 0.3 : cerco.urgenza === 'MEDIA' ? 0.6 : 1;
  return Math.round(base * (1 - score) * fattoreUrgenza + 4);
}
