# ACC v6.82 TEST — Storico DS automatico

Origine: ACC v6.81 TEST. Solo frontend, nessun cambiamento al database né alla produzione.

- Lo Storico unisce i piani già salvati in `acc_ds_battle_plans` con i resoconti esistenti, senza creare duplicati (chiave venerdì + slot).
- Titolari e riserve sono recuperati dai piani salvati; non è più necessario registrarli una seconda volta. È una registrazione di **assegnazione**, non una prova di effettiva presenza.
- Gli esclusi documentati si leggono da `acc_ds_rotation_exclusions`. Se esistono entrambi i piani, lo Storico ricostruisce anche gli iscritti non convocati confrontando le registrazioni e l'unione dei due team. Una formazione presente in entrambi non viene conteggiata come esclusione.
- I punteggi OCR già verificati appaiono nella scheda della battaglia ricostruita.
- Se l'esito esiste già, viene mostrato. Se manca, un R4/R5 può registrarlo con un solo comando direttamente dalla scheda, riutilizzando la RPC già presente `acc_ds_insert_manual_history` e i giocatori del piano.
- Il salvataggio delle formazioni mantiene la RPC esistente di sincronizzazione delle esclusioni dopo il salvataggio di entrambi i piani.
- Restano disponibili i controlli manuali solo per battaglie senza alcun piano salvato.

## Verifiche
- 8 test automatici sulla proiezione (due team, 20+10, esclusioni, niente doppi conteggi, nessuna esclusione con un solo team, esito preesistente).
- Test esistenti OCR v6.81 superati.
- Controllo sintattico su tutti i file JavaScript superato.
- Nessun collaudo autenticato/browser mobile completato in questa sessione.

## Stato ACC DEMO al 13/11/2026 (sola lettura)
- Due piani salvati (20 titolari e 10 riserve ciascuno), revisione 2.
- 9 esclusioni documentate nel database.
- 27 punteggi individuali del Team A salvati.
- Nessun esito Team A/B registrato nelle tabelle dello storico, sebbene l'utente abbia confermato verbalmente la vittoria del Team A.
- Iscrizioni nel database: 31 disponibilità A e 39 B, valori da riconciliare con gli elenchi manuali precedenti.
