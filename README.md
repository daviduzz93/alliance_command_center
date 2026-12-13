# Alliance Command Center (ACC)

Web app mobile-first per la gestione di un’alleanza di Last War (Desert Storm, Treni giornalieri, Roster e OCR, Classifiche, Calendario eventi, Notifiche Push, Guide S1–S6 in 5 lingue).

## Struttura del repository (`deploy/acc-test`)

- `site/` — **unico sorgente pubblicato su Cloudflare Pages** (asset runtime HTML/CSS/JS, PWA, `_headers`, guide JSON e icone). Non inserire file di test, note, SQL o script in questa cartella.
- `tests/` — suite di test automatici Node (`node --test tests/*.cjs`) e verifiche SQL (`tests/sql/`).
- `deployment/` — migrazioni SQL versionate per Supabase, snapshot e runbook di rilascio ([`deployment/README.md`](deployment/README.md), [`deployment/PRODUCTION_CUTOVER_RUNBOOK.md`](deployment/PRODUCTION_CUTOVER_RUNBOOK.md)).
- `docs/` — documentazione tecnica (regole generatore DS e archivio storico delle versioni precedenti).
- `scripts/` — utility offline di supporto.
- `.github/workflows/` — pipeline di verifica e deploy automatico su `acc-test` (Cloudflare Pages).

## Verifiche locali

```bash
# Controllo sintassi JS
find site -maxdepth 1 -name '*.js' -print0 | xargs -0 -n1 node --check

# Suite di regressione completa
node --test tests/*.cjs
```

## Sicurezza e ambienti

- `deploy/acc-test` punta esclusivamente all’ambiente **TEST** (`acc-test.pages.dev` + Supabase `acc-test`).
- `site/config.js` contiene solo `SUPABASE_URL` e la chiave publishable/anon: mai committare `service_role`, token Cloudflare o credenziali private.
- Per la promozione verso produzione (`main` + Supabase PROD), seguire [`deployment/PRODUCTION_CUTOVER_RUNBOOK.md`](deployment/PRODUCTION_CUTOVER_RUNBOOK.md).
