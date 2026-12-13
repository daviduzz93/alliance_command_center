# ACC v6.78 TEST — Import risultati DS via screenshot

Base: ACC v6.77 TEST. Solo build locale: nessun deploy, nessuna modifica a Supabase.

## Nuove funzioni
- Storico e statistiche DS: R4/R5 visualizzano **Importa punteggi da screenshot · OCR**.
- Selezione venerdì e Team A/B, caricamento simultaneo di immagini PNG/JPG/WebP.
- OCR in browser tramite Tesseract.js 5.1.1, già impiegato come fallback nel modulo Vision Membri; immagini non caricate su server ACC.
- Anteprima correggibile: posizione, associazione esatta al giocatore ACC, punti, eliminazione di singole righe.
- Nomi ambigui/non trovati richiedono scelta manuale; nessun salvataggio di righe non associate. Evita duplicati fra giocatori nella stessa importazione.
- Salvataggio tramite Supabase `acc_leaderboard_scores`, che è già letto dallo Storico; upsert su (alliance_id,event_type,event_date,slot,player_id).
- Se esistono punteggi pregressi, chiede conferma esplicita prima di aggiornarli. RLS esistente riserva la scrittura agli R4/R5 della stessa alleanza.
- In caso di lettura OCR non soddisfacente, supporta incolla manuale `posizione; nickname; punteggio`.
- Inclusa trascrizione verificabile dei 27 punteggi DS Team A del 13/11/2026 nel file `DS_A_2026-11-13_PUNTEGGI_DA_IMPORTARE.txt`.

## Limiti
- L'OCR può sbagliare; l'ufficiale deve verificare tutti i valori prima del salvataggio.
- I punteggi non certificano partecipazioni o assenze dei convocati.
- La vittoria e la formazione devono esistere nello storico separatamente, tramite registrazione manuale se mancanti.
- Il progetto TEST acc-test non contiene un'alleanza denominata LADG: i dati reali non sono stati inseriti automaticamente in un'altra alleanza.
- Le immagini non vengono archiviate e l'OCR richiede il caricamento della libreria da CDN.
- Da verificare flusso autenticato end-to-end con account R4/R5 su ambiente TEST.

## Controlli
- Test parser/matching/validazione: `node tests/ds-scores-vision.test.cjs`.
- Sintassi di tutti i file JS verificata tramite `node --check`.
- Nessuna modifica alla produzione, a GitHub o al database.
