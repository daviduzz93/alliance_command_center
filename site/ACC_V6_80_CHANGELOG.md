# ACC v6.80 TEST — DS Score Vision dedicato

- Lettura OCR dedicata alla classifica Desert Storm: nickname `[LADG]`, punti interi e posizione.
- Ritaglio zona nickname/punti degli screenshot in stile Last War (senza usare l’OCR dei Membri).
- Matching esatto o suggerito con revisione obbligatoria dei casi incerti.
- Lista dei risultati completamente ricostruita: niente etichette Potenza (M) o HQ; campi Posizione, Membro ACC, Punti DS.
- Layout mobile a schede compatte, layout desktop a griglia, controlli e salvataggio invariati.
- OCR di prova eseguito sulle 3 schermate Team A del 13/11/2026 con Tesseract CLI: 27 righe nome/punteggio estratte; 23 nomi abbinati o suggeriti sul roster simulato, 4 da verificare. Questi risultati locali non certificano il riconoscimento browser su dispositivi mobili.
- Verifica grafica automatizzata browser non completabile nell’ambiente corrente: navigazione browser bloccata. Non dichiarare UI validata.
- Nessuna modifica a Supabase o produzione.
