# ACC TEST: Suggerisci Team B, correzione interazione

Problema verificato nel sorgente: con 20 titolari e 10 riserve la prima pressione non elaborava alcuna proposta ma modificava solo un'etichetta e un messaggio distante dal pulsante. Se il controllo era disabilitato (iscrizioni chiuse, nessun iscritto caricato, permessi/data), non compariva una spiegazione accanto al pulsante. Errori e proposte invariate comparivano lontani dall'azione.

Correzione limitata al modulo `ds-lineups.js`:
- Per squadre complete la conferma avviene in un dialogo al primo clic, e dopo l'approvazione l'algoritmo viene eseguito nello stesso evento.
- La formazione salvata non viene sovrascritta: solo la selezione locale viene modificata; resta necessario salvare.
- Stato ed errori appaiono vicino al pulsante, anche in caso di proposta identica o vincoli non soddisfatti.
- Per button disabilitato è mostrata la causa. Rimane la regola di non suggerire nuovi iscritti dopo la chiusura delle iscrizioni.
- Tutte le modifiche sono isolate nella build TEST; nessuna scrittura su database.

Test: suite Node preesistente e nuovo controllo regressione del wiring superati, `node --check` su tutti i JS. Non eseguito un end-to-end autenticato nel browser.
