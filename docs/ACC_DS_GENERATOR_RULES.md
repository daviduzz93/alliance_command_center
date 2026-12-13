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
