# ACC TEST — Correzione recupero titolari/riserve (candidata, non rilascio approvato)
Base: ACC v6.85 TEST. Non modifica database, produzione o repository remoto.

- `ds-history-view.js`: mostra i gruppi Titolari/Riserve automaticamente aperti in ogni battaglia; errori da fonti opzionali non nascondono i piani salvati. Eventuali errori di lettura del piano sono esplicitati.
- `ds-manual-history.js`: quando la battaglia è già ricostruita da un piano salvato, il comando non apre più una nuova maschera vuota: apre invece la scheda dello Storico. Per sessioni veramente mancanti, prova a caricare la formazione all'apertura e al cambio data/team, senza un pulsante aggiuntivo.
- `index.html`: cache bust per gli script modificati.

Test: 43 file JS con sintassi valida; 7/7 verifiche specifiche recupero 20+10; 6/6 test identità; 6/6 test esclusioni; OCR parser check superato.
Limite: test autenticato end-to-end e verifica visiva non eseguiti; nessuna dichiarazione di fix definitivo finché non verificato sul sito.
