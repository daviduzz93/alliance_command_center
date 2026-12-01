# ACC v6.84 TEST — Correzione false esclusioni da identità in attesa

- Storico DS: acquisisce anche le richieste di collegamento del roster ancora in attesa.
- Se il nuovo account ha già creato una scheda automatica e la richiesta collega esplicitamente quel profilo a una scheda storica, le due identità sono equivalenti **solo per il calcolo temporaneo delle esclusioni**. Nessuna fusione di dati o attribuzione automatica definitiva.
- Le esclusioni documentate relative a un profilo duplicato in attesa vengono nascoste nella proiezione se la scheda collegata è già titolare o riserva.
- Non influisce su richieste respinte e non sopprime esclusioni di altri giocatori.
- Corregge BabaYaga / BabaYaga2407 nel DS del 13/11/2026 senza cambiare dati nel database.
- RLS: i collegamenti vengono letti con i permessi esistenti dell'utente autenticato; in caso di errore lo Storico mostra errore invece di ricreare esclusioni scorrette.
- Test: 6 casi di regressione, sintassi JavaScript e integrità ZIP. Browser UI autenticato non collaudato.
- Nessun deploy, nessuna modifica ai database, nessuna modifica alla produzione.
