# ACC TEST deployment automation

This configuration is for **ACC TEST ONLY**. Never connect this branch to the production application.

## Why a separate branch?
The `main` and `test/acc-phase4-ranghi-r1-r5` branches contain older code. The currently published ACC TEST application has 120 files and is snapshotted from its immutable Cloudflare Pages deployment using `deployment/acc-test-snapshot.json`.

## 1. Bootstrap
The `acc-test-bootstrap.yml` workflow downloads the exact deployed snapshot to `site/`, verifies every file's SHA-256 checksum, runs JS syntax checks and the regression suite, then commits the snapshot to `deploy/acc-test`. It refuses to overwrite an existing `site/index.html`.

## 2. Automatic deploy
The `acc-test-deploy.yml` workflow runs on changes to `site/**` on the `deploy/acc-test` branch. It runs tests before deploying only to the Cloudflare Pages project `acc-test`.

Requires a one-time GitHub **environment** `acc-test` with `CLOUDFLARE_API_TOKEN` secret. The token must have Cloudflare Account > Pages > Edit permission, scoped to the intended account. Never commit a Cloudflare token. If the secret is missing, the workflow **fails closed** and does not deploy. The ChatGPT connector credential cannot be copied to GitHub Actions automatically.

## 3. Safety
- `main` remains unchanged.
- `acc-demo` is not a deployment target.
- Supabase PROD is not a target.
- A failed test or missing credential stops deployment.
- Use `site/` as the source of truth after bootstrap; never merge old `main` application files over the current site blindly.
- Review and test functional changes before pushing to the dedicated branch.

Until the GitHub secret is configured, direct Pages deployment remains available through the connected Cloudflare API, without using this workflow.