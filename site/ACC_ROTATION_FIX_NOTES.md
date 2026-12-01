# ACC TEST – Correzione rotazioni DS (build candidata, non rilascio numerato)

## Difetti diagnosticati
1. Calcolo storico: leggeva i report manuali/live, ma ignorava i piani Team A/B salvati in `acc_ds_battle_plans`.
2. Priorità annullate quando non erano completi i report delle ultime quattro settimane.
3. Il pulsante Suggerisci Team B conservava tutti i 30 posti già occupati, quindi non poteva applicare un ricalcolo.

## Correzioni
- Carica e integra i piani storici, dando precedenza ai resoconti definitivi e relative correzioni.
- Conteggia titolari e riserve entrambi come partecipazione. Un'esclusione recente viene compensata da una convocazione successiva; non si usa la cronologia intera come credito.
- Calcola obiettivi di rotazione soltanto sulle settimane disponibili e documentate, senza cancellare esclusioni verificate a causa di settimane mancanti.
- L'algoritmo può dare priorità alle esclusioni ancora non compensate.
- Con team già pieno, richiede un secondo clic esplicito prima di sostituire in locale i 20 titolari e le 10 riserve. Nessuna scrittura finché l'utente non salva il piano.
- Mantiene stili esistenti per i pulsanti e invalida cache delle tre risorse modificate.

## Verifiche
- Test sintetico con 38 candidati / 30 posti / 8 esclusi.
- Test storico compensazione esclusione, riserve valide, periodo incompleto.
- Suite test JS esistente e syntax check di tutti i moduli JS superati.
- Database acc-test letto, nessuna scrittura; database produzione intatto.
- NON effettuato test browser autenticato né pubblicazione: verificare con dati della sessione.
