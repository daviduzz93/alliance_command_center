# ACC TEST - Membri Last War, account ACC e R5

## Diagnosi verificata su ACC DEMO, 2026-12-01
- 97 schede Last War attive; un solo R5 (Rougenarde).
- Demo Boss e test123 sono archiviati dal 15 novembre 2026. Non sono stati cancellati.
- `roster.js` ricreava schede virtuali da `alliance_memberships`, incluse le identità test archiviate. Per Demo Boss usava il rango applicativo R5 causando un falso secondo R5.

## Correzione
- La lista Membri, i contatori e i gruppi R1-R5 derivano solo da `alliance_members` non archiviati.
- Gli account ACC rimangono utilizzabili per accesso, gestione e collegamento ma non diventano automaticamente giocatori Last War.
- Nessuna modifica al database, ai permessi degli account o alle formazioni DS.
- Cache busting sullo script `roster.js`.

## Collaudo
- Test automatico `node tests/roster-active-only.test.cjs`.
- Non ancora validato nel browser con una sessione autenticata.
