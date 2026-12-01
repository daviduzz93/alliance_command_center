# ACC v6.77 TEST — Nucleo dinamico Desert Storm

Base: ACC v6.76 TEST fornita dall’utente. Solo pacchetto locale TEST, nessun deploy o modifica database.

- Rimossa la soglia fissa T1 36M in `ds-lineups.js`.
- Nucleo calcolato a ogni suggerimento per Team A e Team B separatamente, massimo `min(8, ceil(disponibili * 25%))`.
- Le classificazioni persistenti core/strong sono preferenze per gli ufficiali, non garanzie illimitate: anche 38 giocatori già marcati core producono al più 8 core.
- Le riserve contano come partecipanti; eliminato il criterio `reserveStreak` dalla priorità di accesso alla formazione.
- Esclusioni recenti e storico continuano a essere gestiti dal modulo esistente `ds-rotation-history.js`.
- La selezione manuale R4/R5 non viene alterata, resta validata contro disponibilità/capienza.
- Test in `tests/dynamic-core.test.cjs`: quota, cap, 38+38, 76 con doppia disponibilità, selezione singolo turno, esclusioni e riserve.
- Controlli statici: `node --check` di tutti i JS root e test esistenti vision core.

NON testati: browser autenticato, salvataggio su Supabase, test end-to-end, distribuzione Cloudflare.
Nessuna modifica a GitHub, Supabase o produzione.
