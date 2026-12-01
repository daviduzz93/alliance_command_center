# ACC DS · Correzione selezione / gruppi / 3 su 4 (candidata TEST)

La selezione dei 30 convocati considera prima la priorità documentata 3/4, preserva i giocatori competitivi disponibili quando il vincolo lo consente, e riclassifica dinamicamente SOLO i convocati in Nucleo 3, Forti 8 e Rotazione 19. Alternanza Strong titolare/riserva mantenuta. I blocchi R4/R5 restano inalterati. I conflitti che escludono giocatori prioritari impediscono l'applicazione della proposta.

Verifica: test automatici sotto tests/*.cjs, compreso real-team-b-2026-11-27.test.cjs con dati T1 e convocazioni precedenti consultati in ACC DEMO TEST. Non è stato eseguito un test browser autenticato. Supabase e produzione non modificati.
