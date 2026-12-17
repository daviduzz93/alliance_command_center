# ACC Widget Android TEST

Widget Android nativo: il prototipo compare nella Home, non dentro la web app di ACC.
Questa prova è interamente offline: calendario, iscrizioni e formazioni sono fittizi.
Non contiene Internet, accesso utente, chiavi ACC o notifiche. Non pubblica il sito.

Con Java JDK e Android SDK (platform android-35, build-tools 35.0.0):
```sh
bash build.sh
```

Dopo l'installazione dell'APK di prova, apri "ACC Widget TEST" e tocca "Aggiungi alla Home".
Prova "Mostra tutti (4)" e "Nascondi" direttamente nella Home. Prova gli stati DS e i temi
nella schermata di configurazione. Il conto alla rovescia è nativo; Android può ritardare
i cambi colore in risparmio energetico. Per leggere dati reali di ACC TEST serviranno
un collegamento autenticato e test di aggiornamento a sito chiuso. L'APK di prova ha una
firma temporanea: per sostituirlo con una nuova build potrebbe dover essere disinstallato.
