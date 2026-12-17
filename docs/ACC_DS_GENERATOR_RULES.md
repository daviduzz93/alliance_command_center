# Regole di rotazione Desert Storm

## Ciclo dell’alleanza

Il primo venerdì dello storico avvia il primo ciclo. In assenza di storico la prima formazione fa da riferimento. Ogni ciclo comprende quattro venerdì consecutivi di calendario. A e B condividono la stessa data. Il calcolo usa lo storico disponibile, quindi importare un venerdì precedente può riallineare i cicli.

Un titolare e una riserva valgono una convocazione ciascuno, anche senza punteggio. Una settimana senza iscrizione non pesa. Se manca la formazione necessaria per verificare un’esclusione, la partecipazione rimane sconosciuta. Al reset si azzerano i conteggi del ciclo. L’ultima esclusione documentata resta prioritaria fino alla successiva convocazione. L’ultimo ruolo resta disponibile per l’alternanza.

## Proposta per 20 titolari e 10 riserve

1. Rispettare disponibilità e selezioni manuali. Segnalare i conflitti e impedire doppie assegnazioni fra squadre.
2. Determinare i gruppi per squadra prima delle esclusioni. I tre del Nucleo sono titolari e gli otto Forti sono sempre convocati.
3. Per i Forti preferire quattro titolari e quattro riserve. Alternare i ruoli secondo l’ultima convocazione verificata. A parità di alternanza, minimizzare lo scarto fra le somme T1 note dei due gruppi di Forti.
4. Per i 19 posti in Rotazione dare precedenza alle esclusioni in attesa di recupero, poi al numero di esclusioni del ciclo, quindi ai nuovi iscritti e alla coda continua. La T1 assente non blocca la partecipazione.
5. Con iscritti costanti, in quattro venerdì sono disponibili 76 convocazioni in Rotazione. Il 3/4 per tutti è possibile fino a 36 iscritti. Per 37, 38, 39 e 40 iscritti mancano rispettivamente 2, 5, 8 e 11 convocazioni. Avvisare prima di applicare la proposta e segnalare eventuali esclusioni ripetute.
6. Gli R4/R5 possono effettuare deroghe manuali. Il generatore conserva i blocchi e segnala eventuali incompatibilità.

## Coda continua condivisa

Il Laboratorio ricostruisce la coda dai venerdì precedenti. Contano le formazioni confermate e i resoconti definitivi con la rettifica più recente. Una proposta, un piano tattico e un elenco di esclusioni derivato da un piano provvisorio non fanno avanzare la coda. La priorità della prima iscrizione vale finché manca una prima opportunità verificabile.

Il primo turno usa l’ordine degli identificativi stabili dei giocatori. A ogni venerdì i nuovi iscritti entrano in fondo e chi è escluso si sposta in fondo mantenendo l’ordine relativo. Gli assenti e i giocatori momentaneamente promossi mantengono il proprio posto relativo. La coda sopravvive al cambio di ciclo. Si applica all’alleanza prima del filtro per squadra.

In Laboratorio, aprire **Rotazioni** nel Team A o B per consultare la proposta automatica prima delle deroghe manuali. Un’eventuale rettifica di uno storico precedente viene considerata al caricamento successivo. La coda è calcolata sui dati condivisi disponibili al caricamento. Non richiede una nuova tabella.

## Regole precedenti archiviate

Le note seguenti documentano la logica precedente. In caso di conflitto prevalgono le regole sopra.

# ACC · Regole vincolanti del generatore Desert Storm

Fonte: decisioni confermate per LADG / ACC DEMO al 25 novembre 2026.

1. Iscrizioni: ogni sessione DS ammette massimo 20 titolari + 10 riserve. Una persona non può occupare due posti tra Team A e B.
2. Partecipazione: titolari e riserve sono equivalenti per le rotazioni. Non si usa la presenza nella classifica OCR per inferire un'esclusione.
3. Rotazioni: obiettivo di almeno 3 convocazioni ogni 4 iscrizioni documentate. Le settimane non iscritte non sono esclusioni. Lo storico non sufficientemente verificato resta sconosciuto.
4. Finestra storica: esclusioni degli ultimi 30 giorni; considera formazioni salvate, registrazioni, archivi e correzioni. Le esclusioni ripetute ricevono priorità.
5. Gruppi sugli ammessi (non sugli iscritti): Nucleo 10%, Forti 25%, Rotazione 65%; su 30 posti arrotondamento operativo 3 / 8 / 19. Gruppi dinamici, non soglia T1 fissa.
6. Nucleo: membri più affidabili e performanti, normalmente titolari. Forti: competitivi come titolari o riserve. Rotazione: priorità di recupero secondo il punto 3.
7. Nucleo/Forti/Rotazione e obiettivo 3/4 possono entrare in conflitto. Non inventare un successo: 3/4 guida le scelte non fissate e l'interfaccia segnala qualsiasi deviazione dalle quote. Se mancano posti, non promettere garanzie impossibili.
8. Strategia: quattro Strikers scelti tra i titolari già convocati valutando potenza e abilità. NON imporre 'i 4 più forti tra tutti gli iscritti sempre titolari' come regola di selezione del roster.
9. Distribuzione: la potenza T1, i punteggi DS e l'equilibrio A/B influenzano titolarità ed edifici dopo la decisione di partecipazione; potenza non deve annullare il recupero 3/4.
10. Le modifiche manuali di R4/R5 non vengono sovrascritte senza conferma esplicita. Un conflitto nella formazione corrente deve essere spiegato in loco.
11. Qualità: test automatici con 38 iscritti su quattro DS, riserve conteggiate, limiti 20+10, quote ragionevoli, assegnazioni preesistenti. Non dichiarare test browser reali se non effettuati.
12. UI: riutilizzare i componenti e stili esistenti, senza introdurre pulsanti fuori tema o disallineati.

Nota: le iscrizioni cambiano ogni settimana. Test con 38 iscritti fissi serve solo come stress test, non descrive la realtà LADG né giustifica l’esclusione ripetuta dei Forti. Usare le ultime quattro iscrizioni documentate di ogni persona.

## Verifica implementazione (25/11/2026)
- Gruppo Forti: otto profili T1 più potenti dopo la scelta dei tre Nucleo; storico DS come criterio di merito per il Nucleo e spareggio nei Forti. Esempio: 7° per T1 = Forte se tra i primi 11 e non Nucleo.
- Priorità 3/4 documentata prima delle quote: una regola del 75% non può essere dichiarata rispettata se non vi sono posti sufficienti.
- Forti: convocazione preferita, alternanza titolare/riserva secondo l'ultima convocazione verificata, rispettando i vincoli tattici e i blocchi manuali.
- Quote 3/8/19: obiettivo monitorato sulla squadra finale; il generatore segnala eventuali scostamenti dovuti a 3/4 o scelte manuali.

## Correzione di integrazione (25/11/2026)
- Prima comporre il roster di 30 persone: precedenza alle necessità 3/4 documentate, quindi ai profili Core/Forti, poi completamento per rotazione e T1.
- Poi classificare la squadra EFFETTIVAMENTE convocata nei gruppi 3 Nucleo, 8 Forti, 19 Rotazione. Non classificare soltanto i partecipanti esclusi o applicare quote su una selezione futura.
- La quota Nucleo/Forti non può trasformare una priorità 3/4 in un'esclusione invisibile; se la capacità non consente di proteggerla, la proposta non viene applicata e il conflitto deve essere esplicito.
- Proteggere il significato di titolare e riserva, i vincoli manuali R4/R5 e l'alternanza delle settimane precedenti per i Forti.
- Regressione con iscritti reali del Team B 27/11: i profili Vining, Vigo phoenix wolf, Solid, joleenzy, daviduzz e LouxX non devono essere esclusi arbitrariamente; la distribuzione 3/8/19 è un vincolo sulle 30 convocazioni.
