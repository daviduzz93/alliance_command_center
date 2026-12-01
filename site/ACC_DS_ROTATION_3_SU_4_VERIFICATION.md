# ACC TEST – Rotazione DS 3 partecipazioni su 4 iscrizioni

## Regola implementata
- Finestra delle ultime 4 iscrizioni documentate (la DS in preparazione + fino a 3 iscrizioni precedenti nelle ultime quattro settimane, coerentemente con il limite storico di 30 giorni).
- Presenza in un piano salvato come titolare O riserva = partecipazione. I punteggi/OCR non influiscono sul conteggio.
- Se una settimana non ha un piano completo né un'esclusione esplicita, non dichiararla esclusione: lo stato resta incerto.
- Penalizzazione persistente per esclusioni comprese nella finestra, anche dopo una convocazione successiva; il semplice recupero di una singola esclusione non cancella il rapporto partecipazioni/iscrizioni.
- Priorità dei giocatori a rischio 3/4 nella selezione dei 30 posti, sia come titolari sia come riserve, prima di potenza T1 e preferenze dei gruppi.
- Le scelte manuali R4/R5 rimangono rispettate. In situazioni con vincoli o capienza insufficienti, 3/4 è un obiettivo e non una garanzia matematica.

## Origine del bug
`ds-lineups-engine.js` riorganizzava i candidati alle riserve per tier prima della priorità di recupero. Così anche una selezione iniziale corretta poteva scartare chi aveva perso già una DS.

## Test eseguiti
- Simulazione a quattro settimane: 38 iscritti identici, 30 convocati, 8 esclusi ogni settimana, nessuna esclusione ripetuta, ognuno almeno 3/4.
- Test di partecipazione riserve; test piani salvati; test OCR/identità preesistenti.
- Sintassi di tutti i JS al livello principale; ZIP verificato.

## Limiti
- Nessun salvataggio o modifica ai dati TEST o PROD.
- Non collaudato attraverso un browser autenticato con gli R4/R5.
- Se un giocatore si iscrive solo a Team A, disponibilità e limite dei posti potrebbero impedire la soglia 3/4 pur con algoritmo corretto.
- Le scelte manuali confermate non sono sovrascritte senza consenso.
