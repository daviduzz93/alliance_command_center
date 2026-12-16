# ACC — Production Cutover Runbook

Guida operativa per promuovere in sicurezza la build verificata da `deploy/acc-test` + Supabase TEST (`tehijaphavnemchizzbm`) verso produzione (`main` + Supabase PROD `gxpfultivhwxkjffvbjx` + Cloudflare Pages PROD).

> **Regola fondamentale:** non eseguire il merge cieco di vecchi file dalla root di `main` (v0.7.1) sopra `site/`. La sorgente autorevole dell’app è esclusivamente `site/` su `deploy/acc-test`.

---

## 0. Prerequisiti (prima di toccare produzione)

- [ ] Completare lo smoke test reale da smartphone su `https://acc-test.pages.dev/` con due account (`R4/R5` + `R1–R3`):
  - **Desert Storm:** modifica iscrizione da secondo R4 mentre il primo ha la bozza aperta; conferma formazione e visibilità lato `R1–R3` nello Storico.
  - **Treni:** salvataggio indipendente Partenza 1 e Partenza 2; vista regole `R1–R3` con entrambe le partenze e nomi dei giorni.
  - **Sessione & rete:** ricarica pagina in breve modalità aereo (deve comparire il retry, mai onboarding vuoto); logout completo e cambio account.
  - **Mobile & PWA:** selettore lingua sopra il footer, tap target login/registrazione, ricerca guide S1–S6 nelle 5 lingue, verifica assenza errori CSP in console (incluso Vision OCR su screenshot).
- [ ] Tutti i controlli locali e CI verdi su `deploy/acc-test`:
  ```bash
  find site -maxdepth 1 -name '*.js' -print0 | xargs -0 -n1 node --check
  node --test tests/*.cjs
  ```

---

## 1. Ripristino e allineamento Supabase PROD (`gxpfultivhwxkjffvbjx`)

1. **Riattiva il progetto** `alliance-command-center` (`gxpfultivhwxkjffvbjx`) dalla dashboard Supabase e verifica un **backup/snapshot** recente prima di applicare DDL.
2. **Verifica parità schema base rispetto a `acc-test`** prima delle migrazioni (controlla che tabelle/RPC pre-esistenti come `acc_sync_vision_roster_v2`, `acc_train_assignments`, `acc_leaderboard_scores`, `acc_train_rule_sets`, `acc_ds_registrations` siano presenti su PROD):
   ```sql
   SELECT tablename
   FROM pg_tables
   WHERE schemaname = 'public'
   ORDER BY tablename;
   ```
3. **Applica le migrazioni SQL in `deployment/` esattamente in questo ordine** (dipendenze verificate):
   1. `deployment/20261212_ds_confirmed_lineups.sql` *(crea `acc_ds_confirmed_lineups`)*
   2. `deployment/20261213_ds_confirmation_guard.sql` *(aggiunge colonna `revision` e lock advisory su conferme/iscrizioni DS)*
   3. `deployment/20261213_train_second_departures.sql` *(crea `acc_train_second_assignments`)*
   4. `deployment/20261213_ds_confirmed_lineups_member_read.sql` *(abilita lettura `R1–R3` sulle formazioni DS confermate senza overlap RLS)*
   5. `deployment/20261213_security_hardening_vision_and_rls.sql` *(protegge `acc_sync_vision_roster_v2` da chiamate `anon`/cross-alleanza e separa le policy `FOR ALL` sulle 4 tabelle)*
   6. `deployment/20261216_acc_server_registry_cpt_hedge_sync.sql` *(popola `region`, `current_season`, `season_started_on`, `status='active'` e `verified_at` per tutti i 2.304 server `#3`–`#2308` da Captain Hedge)*

   > Nota: se alcune delle migrazioni 1–3 fossero già state applicate in passato su PROD, controlla prima `supabase_migrations.schema_migrations` ed esegui solo quelle mancanti; le migrazioni 4 e 5 sono idempotenti.

4. **Verifica post-migrazione su Supabase PROD:**
   - Controlla privilegi `acc_sync_vision_roster_v2`:
     ```sql
     SELECT has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_exec,
            has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_exec
     FROM pg_proc p
     JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.proname = 'acc_sync_vision_roster_v2';
     -- Atteso: anon_exec = false, auth_exec = true
     ```
   - Esegui **Supabase Security Advisor** e **Performance Advisor** su PROD:
     - `anon_security_definer_function_executable`: deve essere **0**
     - `multiple_permissive_policies`: deve essere **0**
     - `auth_rls_initplan`: deve essere **0**

5. **Impostazioni manuali Supabase Auth (Dashboard PROD e TEST):**
   - **Authentication → Settings (Security):** *Leaked Password Protection* richiede il piano **Supabase Pro** o superiore (sul piano Free l’interruttore non è attivabile).
   - **Authentication → URL Configuration:**
     - `Site URL`: URL HTTPS definitivo (`https://acc-test.pages.dev` su TEST; `https://<tuo-dominio-prod>` su PROD).
     - `Redirect URLs`: includi l’URL HTTPS esatto configurato in `AUTH_REDIRECT_URL` (es. `https://acc-test.pages.dev` e `https://acc-test.pages.dev/`).
   - **Authentication → Providers (Google e Discord):**
     - **Callback URL Supabase da registrare in Google Cloud Console e Discord Developer Portal:**
       - TEST (`acc-test`): `https://tehijaphavnemchizzbm.supabase.co/auth/v1/callback`
       - PROD (`alliance-command-center`): `https://gxpfultivhwxkjffvbjx.supabase.co/auth/v1/callback`
     - **Google:** Google Cloud Console → *APIs & Services → Credentials → Create OAuth client ID (Web application)* → aggiungi la Callback URL di Supabase in *Authorized redirect URIs* → copia Client ID e Client Secret in *Supabase → Authentication → Providers → Google*.
     - **Discord:** Discord Developer Portal → *Applications → New Application → OAuth2 → Redirects* → aggiungi la Callback URL di Supabase → copia Client ID e Client Secret in *Supabase → Authentication → Providers → Discord*.
   - **Edge Functions (se usate, es. Web Push):** verifica che le Edge Functions e i relativi secrets (`VAPID_*`, ecc.) siano presenti e aggiornati su PROD.

---

## 2. Configurazione `site/config.js` per produzione

**Non committare la configurazione PROD su `deploy/acc-test`.** Sul branch di produzione (`main` o branch dedicato di release), aggiorna `site/config.js` con i soli valori **pubblicabili** di produzione:

```js
// Solo chiave PUBBLICABILE di produzione. Nessuna chiave di amministrazione.
window.APP_CONFIG = {
  SUPABASE_URL: "https://gxpfultivhwxkjffvbjx.supabase.co",
  SUPABASE_ANON_KEY: "<CHIAVE_PUBLISHABLE_ANON_PROD>",
  AUTH_REDIRECT_URL: "https://<DOMINIO_PRODUZIONE>",
  AUTH_REDIRECT_VERIFIED: true,
  OAUTH_PROVIDERS: ["google", "discord"]
};
```

Guardrail obbligatori prima del deploy PROD:
- `SUPABASE_URL` punta a `gxpfultivhwxkjffvbjx.supabase.co` (non `tehijaphavnemchizzbm.supabase.co`).
- Nessuna occorrenza di `service_role` in `site/`.
- Nessun file `.md`, `.sql`, `.py`, `.cjs`, `.txt` o cartella `tests/` / `docs/` dentro `site/`.
- `site/_headers` presente e invariato (CSP + header di sicurezza + `Cache-Control`).

---

## 3. Promozione codice (`deploy/acc-test → main`) e Cloudflare Pages PROD

1. Prepara un branch di promozione da `deploy/acc-test` (non da `main` v0.7.1), aggiorna solo `site/config.js` (e, se serve, un workflow dedicato `.github/workflows/acc-prod-deploy.yml` puntato al progetto Cloudflare Pages di produzione con environment GitHub `acc-prod` protetto da approvazione manuale).
2. Configura Cloudflare Pages PROD per servire la cartella `site/`.
3. Verifica dopo il deploy live:
   - `curl -I https://<DOMINIO_PRODUZIONE>/` mostra `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` e `Cache-Control: no-cache`.
   - I percorsi interni rimossi (`/tests/audit-regression.test.cjs`, `/patch_history.py`, `/ACC_V6_83_JOIN_IDENTITY_TEST.sql`) non espongono più alcun file (fallback SPA o 404).
   - Esegui uno smoke test rapido post-lancio con account reale (login, reload offline/online, apertura DS/Treni/Guide/Impostazioni, console browser pulita senza violazioni CSP).
