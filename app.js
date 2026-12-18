/* BOLLA — front-end
   Legge i dati dal foglio Google (DATA_MODE='sheet') con fallback ai dati demo
   quando un tab è vuoto o non raggiungibile. */

const CATEGORIE = ['Casa e fai-da-te','Cucina e orto','Trasporti e passaggi','Tecnologia','Cura di persone e animali','Tempo e competenze','Oggetti e prestiti'];
const ZONE = ['Centro','San Rocco','Villaggio Nord','Ponte Vecchio','Borgo Sud'];

const DEMO = {
  profili: [
    {id_profilo:'P001',nome:'Giulia Marchetti',email:'giulia@example.org',zona:'Centro',lat:45.0703,lng:7.6869,stato_verifica:'VERIFICATO',livello_trust:24,badge_attivi:'Affidabile,Volontario'},
    {id_profilo:'P002',nome:'Marco Ferrero',email:'marco@example.org',zona:'San Rocco',lat:45.0790,lng:7.6790,stato_verifica:'VERIFICATO',livello_trust:18,badge_attivi:'Puntuale'},
    {id_profilo:'P003',nome:'Anna Ricci',email:'anna@example.org',zona:'Borgo Sud',lat:45.0520,lng:7.7020,stato_verifica:'IN_VERIFICA',livello_trust:9,badge_attivi:'Nuovo'},
    {id_profilo:'P004',nome:'Luca Bertoldi',email:'luca@example.org',zona:'Villaggio Nord',lat:45.0890,lng:7.6900,stato_verifica:'VERIFICATO',livello_trust:31,badge_attivi:'Affidabile,Formatore'},
  ],
  intenti: [
    {id_intento:'I001',id_profilo:'P003',tipo:'CERCO',titolo:'Riparazione bicicletta',descrizione:'Catena e cambio da sistemare, ho i ricambi.',categoria:'Casa e fai-da-te',urgenza:'ALTA',zona:'Borgo Sud',modalita_economica:'CREDITI',stato:'APERTO'},
    {id_intento:'I002',id_profilo:'P002',tipo:'OFFRO',titolo:'Riparo biciclette in casa',descrizione:'Ho officina domestica, vent\'anni di esperienza.',categoria:'Casa e fai-da-te',urgenza:'MEDIA',zona:'San Rocco',modalita_economica:'MISTO',stato:'APERTO'},
    {id_intento:'I003',id_profilo:'P001',tipo:'OFFRO',titolo:'Ortaggi dall\'orto, a stagione',descrizione:'Zucchine, pomodori e insalata in eccedenza.',categoria:'Cucina e orto',urgenza:'BASSA',zona:'Centro',modalita_economica:'CREDITI',stato:'APERTO'},
    {id_intento:'I004',id_profilo:'P004',tipo:'CERCO',titolo:'Passaggio settimanale in città',descrizione:'Martedì mattina, andata e ritorno.',categoria:'Trasporti e passaggi',urgenza:'MEDIA',zona:'Villaggio Nord',modalita_economica:'EURO',stato:'APERTO'},
    {id_intento:'I005',id_profilo:'P001',tipo:'OFFRO',titolo:'Aiuto compiti matematica',descrizione:'Ragazzi delle medie, due pomeriggi a settimana.',categoria:'Tempo e competenze',urgenza:'MEDIA',zona:'Centro',modalita_economica:'CREDITI',stato:'APERTO'},
    {id_intento:'I006',id_profilo:'P003',tipo:'CERCO',titolo:'Riparazione lavatrice',descrizione:'La lavatrice perde acqua dal fondo. Serve qualcuno che se ne intenda di elettrodomestici.',categoria:'Casa e fai-da-te',urgenza:'ALTA',zona:'Borgo Sud',modalita_economica:'MISTO',stato:'APERTO'},
  ],
  match: [
    {id_match:'M001',id_intento_cerco:'I001',id_intento_offro:'I002',score_compatibilita:0.91,distanza_km:2.2,ttm_stimato_ore:12,stato:'PROPOSTO'},
    {id_match:'M002',id_intento_cerco:'I001',id_intento_offro:'I003',score_compatibilita:0.43,distanza_km:2.9,ttm_stimato_ore:68,stato:'PROPOSTO'},
    {id_match:'M003',id_intento_cerco:'I006',id_intento_offro:'I003',score_compatibilita:0.41,distanza_km:5.5,ttm_stimato_ore:72,stato:'PROPOSTO'},
  ],
  matchEsterni: [
    {id_match_esterno:'E001',id_intento_cerco:'I006',fonte_nome:'CAREservice Torino',fonte_url:'https://www.careservicetorino.it/',titolo_offerta:'Riparazione lavatrici a domicilio',categoria:'Casa e fai-da-te',zona_o_area:'Torino e cintura',distanza_km:4.1,score_esterno:0.72,stato:'PROPOSTO'},
    {id_match_esterno:'E002',id_intento_cerco:'I006',fonte_nome:'Elettroservice Torino',fonte_url:'https://elettroservicetorino.it/riparazione-lavatrici-e-lavasciuga-torino',titolo_offerta:'Riparazione lavatrici - intervento in 4-24 ore',categoria:'Casa e fai-da-te',zona_o_area:'Torino e cintura',distanza_km:3.5,score_esterno:0.7,stato:'PROPOSTO'},
    {id_match_esterno:'E003',id_intento_cerco:'I006',fonte_nome:'Archimede Torino',fonte_url:'https://www.archimede-torino.it/',titolo_offerta:'Riparazione elettrodomestici a domicilio',categoria:'Casa e fai-da-te',zona_o_area:'Torino e cintura',distanza_km:3.5,score_esterno:0.66,stato:'PROPOSTO'},
  ],
  scambi: [
    {id_scambio:'S001',id_match:'M001',id_esecutore:'P002',id_beneficiario:'P003',stato:'ATTESA_CONFERMA',conferma_esecutore:'SI',conferma_beneficiario:'NO',prove_uri:'drive://bolla/prove/S001',tracking_stato:'CONSEGNATO',canale_consegna:'DI_PERSONA'},
    {id_scambio:'S002',id_match:'M003',id_esecutore:'P001',id_beneficiario:'P003',stato:'IN_CORSO',conferma_esecutore:'NO',conferma_beneficiario:'NO',prove_uri:'',tracking_stato:'RITIRO_DA_CONCORDARE',canale_consegna:'A_DOMICILIO'},
    {id_scambio:'S003',id_match:'M000',id_esecutore:'P001',id_beneficiario:'P004',stato:'COMPLETATO',conferma_esecutore:'SI',conferma_beneficiario:'SI',prove_uri:'drive://bolla/prove/S003',tracking_stato:'CONSEGNATO',canale_consegna:'A_DOMICILIO'},
  ],
  competenze: [
    {id_competenza:'C001',id_profilo:'P001',nome_competenza:'Matematica',livello:'AVANZATO',verificata_da:'Comunità Centro'},
    {id_competenza:'C002',id_profilo:'P002',nome_competenza:'Riparazioni meccaniche',livello:'AVANZATO',verificata_da:'Comunità San Rocco'},
    {id_competenza:'C003',id_profilo:'P003',nome_competenza:'Cucito',livello:'BASE',verificata_da:''},
    {id_competenza:'C004',id_profilo:'P004',nome_competenza:'Guida e trasporti',livello:'MEDIO',verificata_da:'Comunità Villaggio Nord'},
  ],
  movTrust: [
    {id_movimento:'T001',timestamp:'2026-01-05T18:00:00Z',id_profilo_sorgente:'SISTEMA',id_profilo_destinatario:'P001',id_scambio:'S003',delta_trust:2,motivo:'Scambio completato con doppia conferma',regola_applicata:'trust.delta_scambio_completato',operatore:'SYSTEM'},
    {id_movimento:'T003',timestamp:'2026-01-06T09:00:00Z',id_profilo_sorgente:'P004',id_profilo_destinatario:'P001',id_scambio:'S003',delta_trust:1,motivo:'Recensione positiva',regola_applicata:'trust.delta_recensione_positiva',operatore:'P004'},
    {id_movimento:'T007',timestamp:'2026-01-13T08:30:00Z',id_profilo_sorgente:'SISTEMA',id_profilo_destinatario:'P003',id_scambio:'S002',delta_trust:-5,motivo:'Mancata presentazione al ritiro concordato',regola_applicata:'trust.delta_no_show',operatore:'SYSTEM'},
  ],
  movCrediti: [
    {id_movimento:'K001',timestamp:'2026-01-05T18:00:00Z',id_profilo:'P001',id_scambio:'S003',delta_crediti:24,causale:'Ore di aiuto compiti erogate',stato:'REGISTRATO'},
    {id_movimento:'K003',timestamp:'2026-01-07T11:00:00Z',id_profilo:'P002',id_scambio:'S000',delta_crediti:12,causale:'Riparazione bici completata',stato:'REGISTRATO'},
    {id_movimento:'K007',timestamp:'2026-01-11T09:00:00Z',id_profilo:'P001',id_scambio:'PR001',delta_crediti:60,causale:'Contributo al progetto Orto Condiviso',stato:'REGISTRATO'},
    {id_movimento:'K010',timestamp:'2026-01-14T10:00:00Z',id_profilo:'P003',id_scambio:'S002',delta_crediti:-15,causale:'Anticipo trattenuto per mancato ritiro',stato:'REGISTRATO'},
  ],
  segnalazioni: [
    {id_segnalazione:'G001',timestamp:'2026-01-13T08:25:00Z',id_scambio:'S002',id_segnalante:'P001',id_segnalato:'P003',tipo:'NO_SHOW',gravita:3,descrizione:'Nessuno presentato all\'orario concordato.',stato:'IN_MEDIAZIONE',parametri_applicati:'mediazione.gravita_lieve_max=2; mediazione.tempo_risposta_ore=72'},
  ],
  progetti: [
    {id_progetto:'PR001',nome:'Orto Condiviso',descrizione:'Aiuole collettive dietro la scuola.',id_promotore:'P001',zona:'Centro',stato:'ATTIVO',crediti_mobilitati:180},
    {id_progetto:'PR002',nome:'Riparazione collettiva bici',descrizione:'Sabato di officina aperta.',id_promotore:'P002',zona:'San Rocco',stato:'ATTIVO',crediti_mobilitati:64},
    {id_progetto:'PR003',nome:'Biblioteca degli attrezzi',descrizione:'Prestito di attrezzi tra vicini.',id_promotore:'P004',zona:'Villaggio Nord',stato:'IN_PREPARAZIONE',crediti_mobilitati:12},
  ],
  comunita: [
    {id_comunita:'CO001',nome:'Comunità Centro',zona:'Centro',n_membri:42,id_referente:'P001',stato:'ATTIVA'},
    {id_comunita:'CO002',nome:'Comunità San Rocco',zona:'San Rocco',n_membri:27,id_referente:'P002',stato:'ATTIVA'},
    {id_comunita:'CO003',nome:'Comunità Villaggio Nord',zona:'Villaggio Nord',n_membri:19,id_referente:'P004',stato:'PAUSA'},
    {id_comunita:'CO004',nome:'Comunità Borgo Sud',zona:'Borgo Sud',n_membri:11,id_referente:'P003',stato:'AVVIAMENTO'},
  ],
  zone: [
    {id_zona:'Z001',nome_zona:'Centro',citta:'Torino',lat:45.0703,lng:7.6869,raggio_km:2},
    {id_zona:'Z002',nome_zona:'San Rocco',citta:'Torino',lat:45.0790,lng:7.6790,raggio_km:2.5},
    {id_zona:'Z003',nome_zona:'Villaggio Nord',citta:'Torino',lat:45.0890,lng:7.6900,raggio_km:3},
    {id_zona:'Z004',nome_zona:'Borgo Sud',citta:'Torino',lat:45.0520,lng:7.7020,raggio_km:2.5},
    {id_zona:'Z005',nome_zona:'Ponte Vecchio',citta:'Torino',lat:45.0640,lng:7.6980,raggio_km:2},
  ],
};

let DATA = DEMO;
let SORGENTE = 'demo';

const state = { view:'esplora', tipo:'', categoria:'', zona:'', q:'', profiloCorrente:'P001' };
const app = document.getElementById('app');

const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; };
const eur = n => new Intl.NumberFormat('it-IT').format(n);
const pct = n => Math.round(n*100) + '%';
const nomeProfilo = id => (DATA.profili.find(p=>p.id_profilo===id)||{}).nome || id;
const intento = id => DATA.intenti.find(i=>i.id_intento===id);
const saldo = id => DATA.movCrediti.filter(m=>m.id_profilo===id).reduce((s,m)=>s+num(m.delta_crediti),0);

function distanza(a,b){const R=6371,t=Math.PI/180;const dLat=(b.lat-a.lat)*t,dLng=(b.lng-a.lng)*t;
  const x=Math.sin(dLat/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dLng/2)**2;
  return 2*R*Math.asin(Math.sqrt(x));}
const zonaDi = nome => DATA.zone.find(z=>z.nome_zona===nome);

function render(){
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active', b.dataset.view===state.view));
  app.innerHTML = ({esplora:viewEsplora,pubblica:viewPubblica,matching:viewMatching,esterno:viewEsterno,
    scambi:viewScambi,profilo:viewProfilo,comunita:viewComunita,mappa:viewMappa,kpi:viewKpi}[state.view]||viewEsplora)();
  bind();
}

function bannerDati(){
  if (SORGENTE === 'sheet') return '';
  return `<p class="small muted" style="margin:0 0 14px">Dati dimostrativi: i tab del foglio sono ancora vuoti o non raggiungibili, quindi l'app mostra gli esempi incorporati.</p>`;
}

function viewEsplora(){
  const list = DATA.intenti.filter(i=>i.stato==='APERTO')
    .filter(i=>!state.tipo || i.tipo===state.tipo)
    .filter(i=>!state.categoria || i.categoria===state.categoria)
    .filter(i=>!state.zona || i.zona===state.zona)
    .filter(i=>!state.q || (String(i.titolo)+String(i.descrizione)).toLowerCase().includes(state.q.toLowerCase()));
  return `
  <h1>Esplora la bacheca</h1>
  <p class="sub">${list.length} intenti aperti su ${DATA.intenti.length} pubblicati. Fonte: ${SORGENTE==='sheet'?'foglio Google':'dati demo'}.</p>
  ${bannerDati()}
  <div class="filters">
    <select data-f="tipo"><option value="">Tutti i tipi</option>
      <option value="CERCO"${state.tipo==='CERCO'?' selected':''}>Cerco</option>
      <option value="OFFRO"${state.tipo==='OFFRO'?' selected':''}>Offro</option></select>
    <select data-f="categoria"><option value="">Tutte le categorie</option>
      ${CATEGORIE.map(c=>`<option${state.categoria===c?' selected':''}>${c}</option>`).join('')}</select>
    <select data-f="zona"><option value="">Tutte le zone</option>
      ${ZONE.map(z=>`<option${state.zona===z?' selected':''}>${z}</option>`).join('')}</select>
    <input data-f="q" placeholder="Cerca nel testo…" value="${state.q}">
  </div>
  <div class="grid">${list.length?list.map(cardIntento).join(''):'<div class="empty">Nessun intento con questi filtri.</div>'}</div>`;
}

function cardIntento(i){
  const eco = {EURO:'Euro',CREDITI:'Crediti',MISTO:'Misto'}[i.modalita_economica]||i.modalita_economica;
  const esterni = DATA.matchEsterni.filter(e=>e.id_intento_cerco===i.id_intento);
  const interno = DATA.match.some(m=>m.id_intento_cerco===i.id_intento);
  const scoperto = i.tipo==='CERCO' && esterni.length;
  return `<article class="card">
    <div class="row"><span class="tag ${String(i.tipo).toLowerCase()}">${i.tipo}</span><span class="pill">${i.urgenza}</span></div>
    <h3>${i.titolo}</h3><p class="small muted">${i.descrizione}</p>
    <div class="metrics"><span>${i.categoria}</span><span>${i.zona}</span><span>${eco}</span></div>
    <div class="metrics"><span>di ${nomeProfilo(i.id_profilo)}</span></div>
    ${scoperto?`<div class="metrics"><span class="tag">${esterni.length} offerte fuori BOLLA</span></div>`:''}
    <p style="margin:12px 0 0"><button class="btn ghost" data-${scoperto?'esterno':'match'}="${i.id_intento}">${scoperto?'Vedi fuori BOLLA':'Trova match'}</button></p>
  </article>`;
}

function viewPubblica(){
  return `
  <h1>Pubblica un intento</h1>
  <p class="sub">Un Cerco o un Offro entra in bacheca e nel motore di matching.</p>
  <form class="card" id="form-intento">
    <label>Tipo<select name="tipo"><option>CERCO</option><option>OFFRO</option></select></label>
    <label>Titolo<input name="titolo" required placeholder="Es. Riparazione bicicletta"></label>
    <label>Descrizione<textarea name="descrizione" required placeholder="Cosa serve, con quali dettagli"></textarea></label>
    <label>Categoria<select name="categoria">${CATEGORIE.map(c=>`<option>${c}</option>`).join('')}</select></label>
    <label>Urgenza<select name="urgenza"><option>BASSA</option><option selected>MEDIA</option><option>ALTA</option></select></label>
    <label>Zona<select name="zona">${ZONE.map(z=>`<option>${z}</option>`).join('')}</select></label>
    <label>Modalità economica<select name="modalita_economica"><option>CREDITI</option><option>EURO</option><option>MISTO</option></select></label>
    <label>Referente<select name="id_profilo">${DATA.profili.map(p=>`<option value="${p.id_profilo}">${p.nome}</option>`).join('')}</select></label>
    <p><button class="btn" type="submit">Pubblica</button></p>
    <p class="small muted" id="form-msg"></p>
  </form>`;
}

function viewMatching(){
  const matches = DATA.match.slice().sort((a,b)=>num(b.score_compatibilita)-num(a.score_compatibilita));
  return `
  <h1>Area matching</h1>
  <p class="sub">Punteggi calcolati sui pesi di <code>PARAMETRI</code>: categoria 35%, zona 25%, trust 20%, urgenza 10%, competenze 10%.</p>
  ${bannerDati()}
  <div class="grid">${matches.length?matches.map(m=>{
    const c=intento(m.id_intento_cerco), o=intento(m.id_intento_offro);
    const s = num(m.score_compatibilita), d = num(m.distanza_km);
    const interno = s >= 0.6;
    return `<article class="card">
      <div class="row"><span class="score">${pct(s)}</span><span class="tag">${m.stato}</span></div>
      <div class="bar"><i style="width:${Math.round(s*100)}%"></i></div>
      <p class="small"><b>${c?c.titolo:m.id_intento_cerco}</b> <span class="muted">di ${c?nomeProfilo(c.id_profilo):'—'}</span><br>
        incontra <b>${o?o.titolo:m.id_intento_offro}</b> <span class="muted">di ${o?nomeProfilo(o.id_profilo):'—'}</span></p>
      <div class="metrics"><span>${d.toFixed(1)} km</span><span>TTM ${m.ttm_stimato_ore} h</span><span>${c?c.categoria:''}</span></div>
      ${interno?'':'<div class="metrics"><span class="tag">sotto soglia 0,60 — resta scoperto</span></div>'}
      <p style="margin:12px 0 0"><button class="btn${interno?'':' ghost'}" data-${interno?'avvia':'esterno'}="${interno?m.id_match:m.id_intento_cerco}">${interno?'Avvia scambio':'Cerca fuori BOLLA'}</button></p>
    </article>`;}).join(''):'<div class="empty">Nessun match nel foglio. Lancia il motore dal foglio per generarne.</div>'}</div>`;
}

function viewEsterno(){
  const esterni = DATA.matchEsterni.slice().sort((a,b)=>num(b.score_esterno)-num(a.score_esterno));
  const gruppi = {};
  esterni.forEach(e=>{ (gruppi[e.id_intento_cerco] = gruppi[e.id_intento_cerco]||[]).push(e); });
  return `
  <h1>Fuori BOLLA</h1>
  <p class="sub">Offerte trovate fuori dalla community per gli intenti Cerco rimasti scoperti. Fonte: ${SORGENTE==='sheet'?'foglio Google':'dati demo'}.</p>
  ${bannerDati()}
  <p class="card small" style="margin-bottom:16px">
    <b>Regola:</b> queste offerte non generano trust e non generano crediti. Non hanno doppia conferma, prove su Drive
    né un profilo con reputazione. Sono un <b>innesco</b>: si contatta la realtà esterna e le si propone di entrare in BOLLA come Offro.
  </p>
  ${Object.keys(gruppi).length ? Object.keys(gruppi).map(id=>{
    const c = intento(id);
    return `<h2>${c?c.titolo:id} <span class="muted small">${c?'· '+c.zona+' · urgenza '+c.urgenza:''}</span></h2>
    <div class="grid">${gruppi[id].map(e=>`
      <article class="card">
        <div class="row"><span class="score">${pct(num(e.score_esterno))}</span><span class="tag">${e.stato}</span></div>
        <div class="bar"><i style="width:${Math.round(num(e.score_esterno)*100)}%"></i></div>
        <h3>${e.titolo_offerta}</h3>
        <p class="small muted">${e.descrizione_offerta||''}</p>
        <div class="metrics"><span>${e.fonte_nome}</span><span>${e.categoria}</span></div>
        <div class="metrics"><span>${e.zona_o_area||''}</span><span>${num(e.distanza_km).toFixed(1)} km</span></div>
        <p style="margin:12px 0 0">${e.fonte_url?`<a class="btn ghost" href="${e.fonte_url}" target="_blank" rel="noopener">Apri la fonte</a>`:'<span class="small muted">Fonte non verificabile: nessun link.</span>'}</p>
        <p style="margin:10px 0 0"><button class="btn" data-rientro="${e.id_match_esterno}">Proponi di entrare in BOLLA</button></p>
      </article>`).join('')}</div>`;
  }).join('') : '<div class="empty">Nessun intento scoperto: tutte le richieste Cerco hanno un Offro interno. Il match esterno entra in gioco solo quando manca la controparte.</div>'}`;
}

function viewScambi(){
  return `
  <h1>Scambi e consegne</h1>
  <p class="sub">Ogni scambio si chiude con la doppia conferma: esecutore e beneficiario.</p>
  ${bannerDati()}
  <div class="grid">${DATA.scambi.length?DATA.scambi.map(s=>`
    <article class="card">
      <div class="row"><span class="pill">${s.id_scambio}</span><span class="tag">${s.stato}</span></div>
      <h3>${nomeProfilo(s.id_esecutore)} → ${nomeProfilo(s.id_beneficiario)}</h3>
      <div class="steps">
        <div class="step"><span class="dot ${s.conferma_esecutore==='SI'?'on':''}"></span>Conferma esecutore: ${s.conferma_esecutore}</div>
        <div class="step"><span class="dot ${s.conferma_beneficiario==='SI'?'on':''}"></span>Conferma beneficiario: ${s.conferma_beneficiario}</div>
        <div class="step"><span class="dot ${s.prove_uri?'on':''}"></span>Prove di consegna: ${s.prove_uri? 'caricate su Drive':'mancanti'}</div>
        <div class="step"><span class="dot"></span>Tracking: ${s.tracking_stato}</div>
        <div class="step"><span class="dot"></span>Canale: ${s.canale_consegna}</div>
      </div>
      ${s.note?`<p class="small muted">${s.note}</p>`:''}
      <p style="margin:12px 0 0"><button class="btn ghost" data-conferma="${s.id_scambio}">Confermo la mia parte</button></p>
    </article>`).join(''):'<div class="empty">Nessuno scambio attivo.</div>'}</div>`;
}

function viewProfilo(){
  const id = state.profiloCorrente;
  const p = DATA.profili.find(x=>x.id_profilo===id) || {nome:'Profilo non trovato',zona:'',stato_verifica:'',badge_attivi:''};
  const mov = DATA.movCrediti.filter(m=>m.id_profilo===id);
  const trust = DATA.movTrust.filter(m=>m.id_profilo_destinatario===id||m.id_profilo_sorgente===id);
  const comp = DATA.competenze.filter(c=>c.id_profilo===id);
  const badge = (p.badge_attivi||'').split(',').filter(Boolean);
  const trustTot = trust.reduce((s,t)=>s+(t.id_profilo_destinatario===id?num(t.delta_trust):0),0);
  return `
  <h1>${p.nome}</h1>
  <p class="sub">${p.zona} · ${p.stato_verifica==='VERIFICATO'?'identità verificata':'verifica in corso'}</p>
  <div class="filters"><select id="sel-profilo">${DATA.profili.map(x=>`<option value="${x.id_profilo}"${x.id_profilo===id?' selected':''}>${x.nome}</option>`).join('')}</select></div>
  <div class="wallet">
    <article class="card">
      <h3>Trust Engine</h3>
      <p><span class="score">${trustTot}</span> <span class="muted small">livello di fiducia dai movimenti</span></p>
      <p class="small muted">Il registro qui sotto è append-only: ogni riga vale una volta, il livello si ricalcola e non si modifica.</p>
      <table><thead><tr><th>Data</th><th>Δ</th><th>Motivo</th><th>Regola</th></tr></thead><tbody>
      ${trust.map(t=>`<tr><td class="small">${String(t.timestamp).slice(0,10)}</td><td style="color:${num(t.delta_trust)>0?'var(--ok)':'var(--warn)'}">${num(t.delta_trust)>0?'+':''}${num(t.delta_trust)}</td><td class="small">${t.motivo}</td><td class="small muted">${t.regola_applicata}</td></tr>`).join('')||'<tr><td colspan=4 class="muted">Nessun movimento.</td></tr>'}
      </tbody></table>
    </article>
    <article class="card">
      <h3>Wallet crediti</h3>
      <p><span class="score">${eur(saldo(id))}</span> <span class="muted small">crediti di comunità</span></p>
      <table><thead><tr><th>Data</th><th>Δ</th><th>Causale</th></tr></thead><tbody>
      ${mov.map(m=>`<tr><td class="small">${String(m.timestamp).slice(0,10)}</td><td style="color:${num(m.delta_crediti)>0?'var(--ok)':'var(--warn)'}">${num(m.delta_crediti)>0?'+':''}${num(m.delta_crediti)}</td><td class="small">${m.causale}</td></tr>`).join('')||'<tr><td colspan=3 class="muted">Nessun movimento.</td></tr>'}
      </tbody></table>
    </article>
  </div>
  <h2>Competenze</h2>
  <div class="grid">${comp.map(c=>`<article class="card"><div class="row"><b>${c.nome_competenza}</b><span class="tag">${c.livello}</span></div>
    <p class="small muted">${c.verificata_da?'Verificata da '+c.verificata_da:'Non ancora verificata'}</p></article>`).join('')||'<div class="empty">Nessuna competenza dichiarata.</div>'}</div>
  <h2>Badge</h2>
  <p>${badge.map(b=>`<span class="tag" style="margin-right:6px">${b}</span>`).join('')||'<span class="muted">Nessun badge.</span>'}</p>`;
}

function viewComunita(){
  return `
  <h1>Comunità e progetti</h1>
  <p class="sub">Gruppi territoriali e iniziative collettive.</p>
  ${bannerDati()}
  <h2>Comunità</h2>
  <div class="grid">${DATA.comunita.map(c=>`<article class="card"><div class="row"><b>${c.nome}</b><span class="tag">${c.stato}</span></div>
    <div class="metrics"><span>${c.zona}</span><span>${c.n_membri} membri</span><span>referente ${nomeProfilo(c.id_referente)}</span></div></article>`).join('')||'<div class="empty">Nessuna comunità.</div>'}</div>
  <h2>Progetti</h2>
  <div class="grid">${DATA.progetti.map(p=>`<article class="card"><div class="row"><b>${p.nome}</b><span class="tag">${p.stato}</span></div>
    <p class="small muted">${p.descrizione}</p>
    <div class="metrics"><span>${p.zona}</span><span>${eur(num(p.crediti_mobilitati))} crediti mobilitati</span></div></article>`).join('')||'<div class="empty">Nessun progetto.</div>'}</div>`;
}

function viewMappa(){
  setTimeout(disegnaMappa,0);
  return `
  <h1>Mappa territoriale</h1>
  <p class="sub">Zone servite, intenti aperti e prossimità. Distanze in linea d'aria.</p>
  ${bannerDati()}
  <div id="mappa"></div>
  <h2>Zone</h2>
  <table><thead><tr><th>Zona</th><th>Città</th><th>Raggio</th><th>Intenti aperti</th></tr></thead><tbody>
  ${DATA.zone.map(z=>`<tr><td>${z.nome_zona}</td><td>${z.citta}</td><td>${z.raggio_km} km</td><td>${DATA.intenti.filter(i=>i.zona===z.nome_zona&&i.stato==='APERTO').length}</td></tr>`).join('')||'<tr><td colspan=4 class="muted">Nessuna zona.</td></tr>'}
  </tbody></table>`;
}

let map;
function disegnaMappa(){
  const el = document.getElementById('mappa');
  if(!el || typeof L==='undefined') return;
  if(map) { map.remove(); map=null; }
  const prime = DATA.zone[0] || {lat:45.0703,lng:7.6869};
  map = L.map('mappa').setView([num(prime.lat)||45.0703, num(prime.lng)||7.6869],12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  DATA.zone.forEach(z=>L.circle([num(z.lat),num(z.lng)],{radius:num(z.raggio_km)*1000,color:'#0d6b6b',weight:1,fillOpacity:.08})
    .addTo(map).bindPopup(`<b>${z.nome_zona}</b><br>${z.citta} · raggio ${z.raggio_km} km`));
  DATA.intenti.filter(i=>i.stato==='APERTO').forEach(i=>{
    const z = zonaDi(i.zona); if(!z) return;
    const j = (String(i.id_intento).charCodeAt(3)%9-4)*0.0012;
    L.marker([num(z.lat)+j,num(z.lng)+j]).addTo(map).bindPopup(`<b>${i.tipo}</b> · ${i.titolo}<br>${i.zona} · ${i.categoria}`);
  });
}

function viewKpi(){
  const m = DATA.match.length ? DATA.match.reduce((s,x)=>s+num(x.score_compatibilita),0)/DATA.match.length : 0;
  const t = DATA.match.length ? Math.round(DATA.match.reduce((s,x)=>s+num(x.ttm_stimato_ore),0)/DATA.match.length) : 0;
  const kpis = [
    ['Intenti aperti', DATA.intenti.filter(i=>i.stato==='APERTO').length],
    ['Match interni', DATA.match.length],
    ['Match fuori BOLLA', DATA.matchEsterni.length],
    ['Score medio interno', pct(m)],
    ['TTM medio', t+' h'],
    ['Scambi attivi', DATA.scambi.filter(s=>s.stato!=='COMPLETATO').length],
    ['Scambi completati', DATA.scambi.filter(s=>s.stato==='COMPLETATO').length],
    ['Crediti in circolo', eur(DATA.movCrediti.reduce((s,x)=>s+num(x.delta_crediti),0))],
    ['Trust assegnato', DATA.movTrust.reduce((s,x)=>s+num(x.delta_trust),0)],
    ['Movimenti trust', DATA.movTrust.length],
    ['Profili attivi', DATA.profili.length],
    ['Profili verificati', DATA.profili.filter(p=>p.stato_verifica==='VERIFICATO').length],
    ['Segnalazioni aperte', DATA.segnalazioni.filter(s=>s.stato==='APERTA').length],
    ['Mediazioni in corso', DATA.segnalazioni.filter(s=>s.stato==='IN_MEDIAZIONE').length],
    ['Progetti attivi', DATA.progetti.filter(p=>p.stato==='ATTIVO').length],
    ['Comunità attive', DATA.comunita.filter(c=>c.stato==='ATTIVA').length],
  ];
  return `<h1>Cruscotto KPI</h1>
  <p class="sub">Calcolati su ${SORGENTE==='sheet'?'dati del foglio':'dati demo'}. Nel foglio le stesse metriche vivono nel tab <code>KPI</code> con formule.</p>
  ${bannerDati()}
  <div class="kpi-grid">${kpis.map(([k,v])=>`<div class="kpi"><b>${v}</b><span>${k}</span></div>`).join('')}</div>`;
}

function bind(){
  document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{state.view=b.dataset.view;render();});
  document.querySelectorAll('[data-f]').forEach(el=>el.oninput=()=>{state[el.dataset.f]=el.value;render();});
  document.querySelectorAll('[data-match]').forEach(b=>b.onclick=()=>{state.view='matching';render();});
  document.querySelectorAll('[data-esterno]').forEach(b=>b.onclick=()=>{state.view='esterno';render();});
  document.querySelectorAll('[data-avvia]').forEach(b=>b.onclick=()=>{state.view='scambi';render();});
  document.querySelectorAll('[data-conferma]').forEach(b=>b.onclick=()=>{b.textContent='Confermato ✓';b.disabled=true;});
  document.querySelectorAll('[data-rientro]').forEach(b=>b.onclick=()=>{
    b.textContent='Proposta pronta — nessun trust, nessun credito';
    b.disabled=true;
  });
  const sel = document.getElementById('sel-profilo');
  if(sel) sel.onchange = () => { state.profiloCorrente = sel.value; render(); };
  const f = document.getElementById('form-intento');
  if(f) f.onsubmit = ev => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    document.getElementById('form-msg').textContent =
      `Pronto per l'invio: ${d.tipo} «${d.titolo}» · ${d.categoria} · ${d.zona} · ${d.modalita_economica} · urgenza ${d.urgenza}. In produzione questa riga va in append sul tab INTENTI.`;
  };
}

/* Un tab vuoto non deve svuotare la schermata: se non porta righe, resta la demo. */
function unisci(dati){
  const out = {};
  Object.keys(DEMO).forEach(k=>{ out[k] = (dati[k] && dati[k].length) ? dati[k] : DEMO[k]; });
  return out;
}

async function avvia(){
  app.innerHTML = '<div class="empty">Carico i dati dal foglio…</div>';
  if (typeof DATA_MODE !== 'undefined' && DATA_MODE === 'sheet' && typeof caricaDalFoglio === 'function') {
    try {
      const dati = await caricaDalFoglio();
      DATA = unisci(dati);
      SORGENTE = Object.keys(dati).some(k=>dati[k] && dati[k].length) ? 'sheet' : 'demo';
    } catch (e) {
      console.warn('BOLLA: fallback ai dati demo', e);
      DATA = DEMO; SORGENTE = 'demo';
    }
  }
  render();
}

avvia();
window.BOLLA = { DEMO, state, saldo, distanza, get DATA(){ return DATA; }, get SORGENTE(){ return SORGENTE; } };
