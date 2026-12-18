# BOLLA — Match esterno

Quando un intento **CERCO** resta scoperto (nessun OFFRO interno sopra la soglia
di `0,60` in `PARAMETRI`), BOLLA cerca l'offerta **fuori** dalla community e
registra il risultato nel tab `MATCH_ESTERNI`.

## La regola che regge tutto

**Le fonti esterne non generano trust e non generano crediti.**

Un match esterno non e uno scambio: non ha doppia conferma, non ha prove su
Drive, non ha un profilo con trust. Per questo `proponiRientroCommunity()`
restituisce `trust: 0` e `crediti: 0`, e non tocca mai `MOVIMENTI_TRUST` ne
`MOVIMENTI_CREDITI`. Il Trust Engine resta valido solo per gli scambi interni.

Il match esterno e un **innesco**: l'utente trova la cosa, contatta la realta
esterna e le propone di entrare in BOLLA come OFFRO. Il vuoto di offerta
diventa un modo per reclutare.

## Flusso

1. `preparaRicercheEsterne()` — trova i CERCO senza match interno, oltre i
giorni di attesa, e costruisce la coda con le query. **Non scrive nulla.**
2. `cercaOfferteEsterne_(query)` — la ricerca web vera. Apps Script non ha un
   motore di ricerca nativo: va collegato `RICERCA_URL`. Senza, la coda resta
   in attesa e nulla viene inventato.
3. `registraMatchEsterni(idIntento, offerte)` — calcola il punteggio esterno,
   applica soglia e tetto, e appende le righe su `MATCH_ESTERNI`.
4. `proponiRientroCommunity(idMatchEsterno)` — prepara il messaggio di
   reclutamento della fonte esterna.
5. `eseguiMatchEsterni()` — il job completo, da collegare a un trigger.

## Punteggio esterno

Non puo usare i pesi interni: fuori non esistono trust ne competenze
verificate. Usa quattro componenti, dal gruppo `esterno.*` di `PARAMETRI`:

| Componente | Peso | Come si calcola |
|---|---|---|
| Pertinenza | 40% | parole >3 lettere di titolo+descrizione trovate nell'offerta |
| Categoria | 25% | coincidenza esatta di categoria |
| Zona | 25% | `1 - km / raggio_default` |
| Disponibilita | 10% | 1 se dichiarata, 0.5 altrimenti |

Soglia minima `0,50`, massimo 3 offerte per intento.

## Colonne di MATCH_ESTERNI

`id_match_esterno` · `timestamp` · `id_intento_cerco` · `fonte_nome` ·
`fonte_url` · `titolo_offerta` · `descrizione_offerta` · `categoria` ·
`zona_o_area` · `distanza_km` · `score_esterno` · `stato` · `note`

`fonte_url` e obbligatoria: senza il link alla fonte il match non e
verificabile e non va registrato.

## Parametri (gruppo `esterno`)

`esterno.attivo` · `esterno.soglia_giorni` (7) · `esterno.peso_pertinenza`
(0,40) · `esterno.peso_categoria` (0,25) · `esterno.peso_zona` (0,25) ·
`esterno.peso_disponibilita` (0,10) · `esterno.score_minimo` (0,50) ·
`esterno.max_risultati` (3) · `esterno.geocodifica` (SI) ·
`esterno.trust_abilitato` (NO) · `esterno.rientro_community` (SI) ·
`esterno.scadenza_giorni` (30)

## Cosa manca perche giri da solo

1. Un servizio di ricerca raggiungibile da Apps Script → `RICERCA_URL`.
2. Un trigger periodico su `eseguiMatchEsterni` (es. giornaliero).
