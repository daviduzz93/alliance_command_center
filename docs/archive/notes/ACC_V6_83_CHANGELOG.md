# ACC v6.83 TEST · Identità prima dell'ingresso

- Da codice invito e nickname, prima di creare l'account nell'alleanza, ACC mostra le schede Last War compatibili.
- Il giocatore sceglie la propria scheda o conferma che è nuovo; per una scheda esistente, apre una richiesta per R4/R5 senza creare un secondo giocatore.
- Se l'utente dichiara di essere nuovo ma esiste un nickname simile, il backend non crea la scheda: registra una richiesta `identity_review`.
- L'R4/R5 può risolvere la richiesta collegandola a una scheda esistente, approvando la nuova identità o rifiutando.
- Nessun collegamento automatico fondato soltanto sulla somiglianza; controllo di autorizzazioni negli RPC.
- Modifiche database installate **solo su acc-test**. ZIP compatibile con queste migrazioni.
- Test: sintassi JS 42 file; dynamic core 14/14; DS OCR parsing PASS; Vision core PASS.
- Non completati: QA browser autenticato, verifica grafica smartphone reale, collaudo end-to-end su invito con due account.
- Non modificati: Supabase produzione, GitHub main, GitHub Pages.
- Nota: le richieste precedenti come quella di BabaYaga restano pendenti; la v6.83 non unifica retroattivamente i dati DS né altera schede esistenti.
