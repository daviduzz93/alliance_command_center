# ACC v6.79 TEST — Allineamento comandi Storico DS

Base: v6.78 TEST. Nessun aggiornamento database e nessuna pubblicazione.

- Unificati i due pulsanti «Registra DS mancante» e «Importa punteggi da screenshot · OCR» dentro una barra di azioni condivisa.
- Eliminata la differenza di margini fra i pulsanti che causava disallineamento verticale.
- Altezza minima, padding e allineamento uniformati a desktop; layout verticale full-width sotto 560px.
- Stili limitati alla toolbar Storico DS; nessun cambiamento a logica OCR, roster o permessi.
- Controllo sintassi di 42 file JavaScript superato.
- Test grafico automatizzato in browser non concluso: Chromium headless non ha completato il rendering nel runtime. Necessaria verifica visiva nell'ambiente TEST.
