/* BOLLA — front-end demo
   Legge i dati demo (DATA_MODE='demo') oppure il foglio Google (DATA_MODE='sheet'). */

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
    {id_intento:'I006',id_profilo:'P002',tipo:'CERCO',titolo:'Prestito trapano per un weekend',descrizione:'Per montare due mensole.',categoria:'Oggetti e prestiti',urgenza:'BASSA',zona:'Centro',modalita_economica:'MISTO',stato:'APERTO'},
  ],
  match: [
    {id_match:'M001',id_intento_cerco:'I001',id_intento_offro:'I002',score_compatibilita:0.91,distanza_km:2.4,ttm_stimato_ore:12,stato:'PROPOSTO'},
    {id_match:'M002',id_intento_cerco:'I004',id_intento_offro:'I005',score_compatibilita:0.63,distanza_km:5.1,ttm_stimato_ore:30,stato:'PROPOSTO'},
    {id_match:'M003',id_intento_cerco:'I006',id_intento_offro:'I003',score_compatibilita:0.58,distanza_km:1.2,ttm_stimato_ore:48,stato:'PROPOSTO'},
  ],
  scambi: [
    {id_scambio:'S001',id_match:'M001',id_esecutore:'P002',id_beneficiario:'P003',stato:'IN_CORSO',conferma_esecutore:'NO',conferma_beneficiario:'NO',prove_uri:'',tracking_stato:'RITIRO_DA_CONCORDARE',canale_consegna:'DI_PERSONA'},
    {id_scambio:'S002',id_match:'M002',id_esecutore:'P001',id_beneficiario:'P004',stato:'ATTESA_CONFERMA',conferma_esecutore:'SI',conferma_beneficiario:'NO',prove_uri:'drive://bolla/prove/S002',tracking_stato:'CONSEGNATO',canale_consegna:'A_DOMICILIO'},
  ],
  competenze: [
    {id_competenza:'C001',id_profilo:'P001',nome_competenza:'Matematica',livello:'AVANZATO',verificata_da:'Comunità Centro'},
    {id_competenza:'C002',id_profilo:'P002',nome_competenza:'Riparazioni meccaniche',livello:'AVANZATO',verificata_da:'Comunità San Rocco'},
    {id_competenza:'C003',id_profilo:'P003',nome_competenza:'Cucito',livello:'BASE',verificata_da:''},
    {id_competenza:'C004',id_profilo:'P004',nome_competenza:'Guida e trasporti',livello:'MEDIO',verificata_da:'Comunità Villaggio Nord'},
  ],
  movTrust: [
    {id_movimento:'T001',timestamp:'2026-01-08T10:15:00Z',id_profilo_sorgente:'SISTEMA',id_profilo_destinatario:'P002',id_scambio:'S000',delta_trust:2,motivo:'Scambio completato con doppia conferma',regola_applicata:'trust.delta_scambio_completato',operatore:'SYSTEM'},
    {id_movimento:'T002',timestamp:'2026-01-09T18:40:00Z',id_profilo_sorgente:'P003',id_profilo_destinatario:'P002',id_scambio:'S000',delta_trust:1,motivo:'Recensione positiva',regola_applicata:'trust.delta_recensione_positiva',operatore:'P003'},
    {id_movimento:'T003',timestamp:'2026-01-12T09:05:00Z',id_profilo_sorgente:'P004',id_profilo_destinatario:'SISTEMA',id_scambio:'S001',delta_trust:-5,motivo:'Mancata presentazione alla consegna',regola_applicata:'trust.delta_no_show',operatore:'SYSTEM'},
  ],
  movCrediti: [
    {id_movimento:'K001',timestamp:'2026-01-08T10:15:00Z',id_profilo:'P002',id_scambio:'S000',delta_crediti:12,causale:'Scambio completato',stato:'REGISTRATO'},
    {id_movimento:'K002',timestamp:'2026-01-08T10:15:00Z',id_profilo:'P003',id_scambio:'S000',delta_crediti:-12,causale:'Scambio completato',stato:'REGISTRATO'},
    {id_movimento:'K003',timestamp:'2026-01-10T11:30:00Z',id_profilo:'P001',id_scambio:'S002',delta_crediti:8,causale:'Ore di aiuto compiti',stato:'REGISTRATO'},
    {id_movimento:'K004',timestamp:'2026-01-11T16:00:00Z',id_profilo:'P004',id_scambio:'',delta_crediti:20,causale:'Contributo progetto Orto Condiviso',stato:'REGISTRATO'},
  ],
  segnalazioni: [
    {id_segnalazione:'G001',timestamp:'2026-01-12T09:10:00Z',id_scambio:'S001',id_segnalante:'P003',id_segnalato:'P004',tipo:'NO_SHOW',gravita:3,descrizione:'Nessuno presentato all\'orario concordato.',stato:'IN_MEDIAZIONE',parametri_applicati:'mediazione.gravita_lieve_max=2; mediazione.tempo_risposta_ore=72'},
  ],
  progetti: [
    {id_progetto:'PR001',nome:'Orto Condiviso',descrizione:'Aiuole collettive dietro la scuola.',id_promotore:'P001',zona:'Centro',stato:'ATTIVO',crediti_mobilitati:180},
    {id_progetto:'PR002',nome:'Riparazione collettiva bici',descrizione:'Sabato di officina aperta.',id_promotore:'P002',zona:'San Rocco',stato:'ATTIVO',crediti_mobilitati:64},
  ],
  comunita: [
    {id_comunita:'CO001',nome:'Comunità Centro',zona:'Centro',n_membri:42,id_referente:'P001',stato:'ATTIVA'},
    {id_comunita:'CO002',nome:'Comunità San Rocco',zona:'San Rocco',n_membri:27,id_referente:'P002',stato:'ATTIVA'},
    {id_comunita:'CO003',nome:'Comunità Villaggio Nord',zona:'Villaggio Nord',n_membri:19,id_referente:'P004',stato:'PAUSA'},
  ],
  zone: [
    {id_zona:'Z001',nome_zona:'Centro',citta:'Torino',lat:45.0703,lng:7.6869,raggio_km:2},
    {id_zona:'Z002',nome_zona:'San Rocco',citta:'Torino',lat:45.0790,lng:7.6790,raggio_km:2.5},
    {id_zona:'Z003',nome_zona:'Villaggio Nord',citta:'Torino',lat:45.0890,lng:7.6900,raggio_km:3},
    {id_zona:'Z004',nome_zona:'Borgo Sud',citta:'Torino',lat:45.0520,lng:7.7020,raggio_km:2.5},
    {id_zona:'Z005',nome_zona:'Ponte Vecchio',citta:'Torino',lat:45.0640,lng:7.6980,raggio_km:2},
  ],
};

const state = { view:'esplora', tipo:'', categoria:'', zona:'', q:'', profiloCorrente:'P001' };
const app = document.getElementById('app');

const eur = n => new Intl.NumberFormat('it-IT').format(n);
const pct = n => Math.round(n*100) + '%';
const nomeProfilo = id => (DEMO.profili.find(p=>p.id_profilo===id)||{}).nome || id;
const titoloIntento = id => (DEMO.intenti.find(i=>i.id_intento===id)||{}).titolo || id;
const saldo = id => DEMO.movCrediti.filter(m=>m.id_profilo===id).reduce((s,m)=>s+m.delta_crediti,0);
const trustFromMov = id => DEMO.movTrust.filter(m=>m.id_profilo_destinatario===id).reduce((s,m)=>s+m.delta_trust,0)
  + DEMO.movTrust.filter(m=>m.id_profilo_sorgente===id).reduce((s,m)=>s+m.delta_trust,0);

function distanza(a,b){const R=6371,t=Math.PI/180;const dLat=(b.lat-a.lat)*t,dLng=(b.lng-a.lng)*t;
  const x=Math.sin(dLat/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dLng/2)**2;
  return 2*R*Math.asin(Math.sqrt(x));}
const zonaDi = nome => DEMO.zone.find(z=>z.nome_zona===nome);

function render(){
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active', b.dataset.view===state.view));
  app.innerHTML = ({esplora:viewEsplora,pubblica:viewPubblica,matching:viewMatching,scambi:viewScambi,
    profilo:viewProfilo,comunita:viewComunita,mappa:viewMappa,kpi:viewKpi}[state.view]||viewEsplora)();
  bind();
}

function viewEsplora(){
  const list = DEMO.intenti.filter(i=>i.stato==='APERTO')
    .filter(i=>!state.tipo || i.tipo===state.tipo)
    .filter(i=>!state.categoria || i.categoria===state.categoria)
    .filter(i=>!state.zona || i.zona===state.zona)
    .filter(i=>!state.q || (i.titolo+i.descrizione).toLowerCase().includes(state.q.toLowerCase()));
  return `
  <h1>Esplora la bacheca</h1>
  <p class="sub">${list.length} intenti aperti su ${DEMO.intenti.length} pubblicati.</p>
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
  return `<article class="card">
    <div class="row"><span class="tag ${i.tipo.toLowerCase()}">${i.tipo}</span><span class="pill">${i.urgenza}</span></div>
    <h3>${i.titolo}</h3><p class="small muted">${i.descrizione}</p>
    <div class="metrics"><span>${i.categoria}</span><span>${i.zona}</span><span>${eco}</span></div>
    <div class="metrics"><span>di ${nomeProfilo(i.id_profilo)}</span></div>
    <p style="margin:12px 0 0"><button class="btn ghost" data-match="${i.id_intento}">Trova match</button></p>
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
    <p><button class="btn" type="submit">Pubblica</button></p>
    <p class="small muted" id="form-msg"></p>
  </form>`;
}

function viewMatching(){
  const matches = DEMO.match.slice().sort((a,b)=>b.score_compatibilita-a.score_compatibilita);
  return `
  <h1>Area matching</h1>
  <p class="sub">Punteggi calcolati sui pesi di <code>PARAMETRI</code>: categoria 35%, zona 25%, trust 20%, urgenza 10%, competenze 10%.</p>
  <div class="grid">${matches.map(m=>{
    const c=DEMO.intenti.find(i=>i.id_intento===m.id_intento_cerco), o=DEMO.intenti.find(i=>i.id_intento===m.id_intento_offro);
    const d = m.distanza_km;
    return `<article class="card">
      <div class="row"><span class="score">${pct(m.score_compatibilita)}</span><span class="tag">${m.stato}</span></div>
      <div class="bar"><i style="width:${m.score_compatibilita*100}%"></i></div>
      <p class="small"><b>${c?c.titolo:m.id_intento_cerco}</b> <span class="muted">di ${c?nomeProfilo(c.id_profilo):'—'}</span><br>
        incontra <b>${o?o.titolo:m.id_intento_offro}</b> <span class="muted">di ${o?nomeProfilo(o.id_profilo):'—'}</span></p>
      <div class="metrics"><span>${d.toFixed(1)} km</span><span>TTM ${m.ttm_stimato_ore} h</span><span>${c?c.categoria:''}</span></div>
      <p style="margin:12px 0 0"><button class="btn" data-avvia="${m.id_match}">Avvia scambio</button></p>
    </article>`;}).join('')}</div>`;
}

function viewScambi(){
  return `
  <h1>Scambi e consegne</h1>
  <p class="sub">Ogni scambio si chiude con la doppia conferma: esecutore e beneficiario.</p>
  <div class="grid">${DEMO.scambi.map(s=>`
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
      <p style="margin:12px 0 0"><button class="btn ghost" data-conferma="${s.id_scambio}">Confermo la mia parte</button></p>
    </article>`).join('')}</div>`;
}

function viewProfilo(){
  const id = state.profiloCorrente;
  const p = DEMO.profili.find(x=>x.id_profilo===id);
  const mov = DEMO.movCrediti.filter(m=>m.id_profilo===id);
  const trust = DEMO.movTrust.filter(m=>m.id_profilo_destinatario===id||m.id_profilo_sorgente===id);
  const comp = DEMO.competenze.filter(c=>c.id_profilo===id);
  const badge = (p.badge_attivi||'').split(',').filter(Boolean);
  return `
  <h1>${p.nome}</h1>
  <p class="sub">${p.zona} · ${p.stato_verifica==='VERIFICATO'?'identità verificata':'verifica in corso'}</p>
  <div class="wallet">
    <article class="card">
      <h3>Trust Engine</h3>
      <p><span class="score">${p.livello_trust}</span> <span class="muted small">livello di fiducia</span></p>
      <p class="small muted">I movimenti qui sotto sono il registro append-only: ogni riga vale una volta, il livello si ricalcola e non si modifica.</p>
      <table><thead><tr><th>Data</th><th>Δ</th><th>Motivo</th><th>Regola</th></tr></thead><tbody>
      ${trust.map(t=>`<tr><td class="small">${t.timestamp.slice(0,10)}</td><td style="color:${t.delta_trust>0?'var(--ok)':'var(--warn)'}">${t.delta_trust>0?'+':''}${t.delta_trust}</td><td class="small">${t.motivo}</td><td class="small muted">${t.regola_applicata}</td></tr>`).join('')||'<tr><td colspan=4 class="muted">Nessun movimento.</td></tr>'}
      </tbody></table>
      <p class="metrics"><span>da movimenti: ${trust.reduce((s,t)=>s+t.delta_trust,0)>0?'+':''}${trust.reduce((s,t)=>s+t.delta_trust,0)}</span></p>
    </article>
    <article class="card">
      <h3>Wallet crediti</h3>
      <p><span class="score">${eur(saldo(id))}</span> <span class="muted small">crediti di comunità</span></p>
      <table><thead><tr><th>Data</th><th>Δ</th><th>Causale</th></tr></thead><tbody>
      ${mov.map(m=>`<tr><td class="small">${m.timestamp.slice(0,10)}</td><td style="color:${m.delta_crediti>0?'var(--ok)':'var(--warn)'}">${m.delta_crediti>0?'+':''}${m.delta_crediti}</td><td class="small">${m.causale}</td></tr>`).join('')||'<tr><td colspan=3 class="muted">Nessun movimento.</td></tr>'}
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
  <h2>Comunità</h2>
  <div class="grid">${DEMO.comunita.map(c=>`<article class="card"><div class="row"><b>${c.nome}</b><span class="tag">${c.stato}</span></div>
    <div class="metrics"><span>${c.zona}</span><span>${c.n_membri} membri</span><span>referente ${nomeProfilo(c.id_referente)}</span></div></article>`).join('')}</div>
  <h2>Progetti</h2>
  <div class="grid">${DEMO.progetti.map(p=>`<article class="card"><div class="row"><b>${p.nome}</b><span class="tag">${p.stato}</span></div>
    <p class="small muted">${p.descrizione}</p>
    <div class="metrics"><span>${p.zona}</span><span>${eur(p.crediti_mobilitati)} crediti mobilitati</span></div></article>`).join('')}</div>`;
}

function viewMappa(){
  setTimeout(disegnaMappa,0);
  return `
  <h1>Mappa territoriale</h1>
  <p class="sub">Zone servite, intenti aperti e prossimità. Distanze in linea d'aria.</p>
  <div id="mappa"></div>
  <h2>Zone</h2>
  <table><thead><tr><th>Zona</th><th>Città</th><th>Raggio</th><th>Intenti aperti</th></tr></thead><tbody>
  ${DEMO.zone.map(z=>`<tr><td>${z.nome_zona}</td><td>${z.citta}</td><td>${z.raggio_km} km</td><td>${DEMO.intenti.filter(i=>i.zona===z.nome_zona&&i.stato==='APERTO').length}</td></tr>`).join('')}
  </tbody></table>`;
}

let map;
function disegnaMappa(){
  const el = document.getElementById('mappa');
  if(!el || typeof L==='undefined') return;
  if(map) { map.remove(); map=null; }
  map = L.map('mappa').setView([45.0703,7.6869],12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  DEMO.zone.forEach(z=>L.circle([z.lat,z.lng],{radius:z.raggio_km*1000,color:'#0d6b6b',weight:1,fillOpacity:.08})
    .addTo(map).bindPopup(`<b>${z.nome_zona}</b><br>${z.citta} · raggio ${z.raggio_km} km`));
  DEMO.intenti.filter(i=>i.stato==='APERTO').forEach(i=>{
    const z = zonaDi(i.zona); if(!z) return;
    const jitter = (i.id_intento.charCodeAt(3)%9-4)*0.0012;
    L.marker([z.lat+jitter,z.lng+jitter]).addTo(map).bindPopup(`<b>${i.tipo}</b> · ${i.titolo}<br>${i.zona} · ${i.categoria}`);
  });
}

function viewKpi(){
  const kpis = [
    ['Intenti aperti', DEMO.intenti.filter(i=>i.stato==='APERTO').length],
    ['Match proposti', DEMO.match.length],
    ['Score medio', pct(DEMO.match.reduce((s,m)=>s+m.score_compatibilita,0)/DEMO.match.length)],
    ['TTM medio', Math.round(DEMO.match.reduce((s,m)=>s+m.ttm_stimato_ore,0)/DEMO.match.length)+' h'],
    ['Scambi attivi', DEMO.scambi.filter(s=>s.stato!=='COMPLETATO').length],
    ['Saldo crediti in circolo', eur(DEMO.movCrediti.reduce((s,m)=>s+m.delta_crediti,0))],
    ['Trust assegnato', DEMO.movTrust.reduce((s,m)=>s+m.delta_trust,0)],
    ['Profili attivi', DEMO.profili.length],
    ['Profili verificati', DEMO.profili.filter(p=>p.stato_verifica==='VERIFICATO').length],
    ['Segnalazioni aperte', DEMO.segnalazioni.filter(s=>s.stato==='APERTA').length],
    ['Mediazioni in corso', DEMO.segnalazioni.filter(s=>s.stato==='IN_MEDIAZIONE').length],
    ['Comunità attive', DEMO.comunita.filter(c=>c.stato==='ATTIVA').length],
  ];
  return `<h1>Cruscotto KPI</h1>
  <p class="sub">I valori qui sono calcolati sui dati demo. Nel foglio, le stesse metriche stanno nel tab <code>KPI</code> con formule vive.</p>
  <div class="kpi-grid">${kpis.map(([k,v])=>`<div class="kpi"><b>${v}</b><span>${k}</span></div>`).join('')}</div>`;
}

function bind(){
  document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{state.view=b.dataset.view;render();});
  document.querySelectorAll('[data-f]').forEach(el=>el.oninput=()=>{state[el.dataset.f]=el.value;render();});
  document.querySelectorAll('[data-match]').forEach(b=>b.onclick=()=>{state.view='matching';render();});
  document.querySelectorAll('[data-avvia]').forEach(b=>b.onclick=()=>{state.view='scambi';render();});
  document.querySelectorAll('[data-conferma]').forEach(b=>b.onclick=()=>{b.textContent='Confermato ✓';b.disabled=true;});
  const f = document.getElementById('form-intento');
  if(f) f.onsubmit = ev => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    document.getElementById('form-msg').textContent =
      `Pronto per l'invio: ${d.tipo} «${d.titolo}» · ${d.categoria} · ${d.zona} · ${d.modalita_economica} · urgenza ${d.urgenza}. In produzione questa riga va in append sul tab INTENTI.`;
  };
}

render();
window.BOLLA = { DEMO, state, saldo, distanza };
