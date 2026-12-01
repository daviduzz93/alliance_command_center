# ACC v6.85 TEST — Correzione riquadro esclusi DS

- Fix specifico al riquadro **Esclusi per settimana** (`ds-exclusions-view.js`), che prima confrontava soltanto gli ID grezzi anche quando lo Storico era consapevole di un collegamento account pendente.
- Usa le equivalenze **solo ai fini della visualizzazione delle esclusioni** per richieste di collegamento ancora pending / pending_confirmation, senza unire schede né scrivere dati.
- Esclusioni reali preservate, anche da dati `eligible` di storici precedenti; richieste rifiutate non sono accorpate.
- Passaggio esplicito delle equivalenze da `ds-history-view.js` al riquadro; aggiornati i cache-buster degli script a v685.
- Test: 6/6 nuovi casi, 6/6 precedenti, sintassi JS e archivio ZIP.
- Nessun aggiornamento al DB TEST o produzione in questa release. Il risultato in UI autenticata deve ancora essere verificato.
