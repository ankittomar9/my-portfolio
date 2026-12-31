# Zero-Cost Deployment, CI/CD & Private Analytics Guide ($0/month)

> **Current deployment status:** **LIVE** on Vercel Hobby (`$0/mo`) at **https://ankit-retro-portfolio.vercel.app** — FastAPI health verified (`GET /api/v1/health` → `200 {"mode":"FASTAPI_LIVE","version":"1.4.0"}`). Every push to `master` auto-deploys via Vercel Git Integration.

---

## 1. Automated CI/CD Pipeline
```text
git push (feat/*, fix/*, docs/*, *-fixup-*, master)
   │
   ▼
GitHub Actions (.github/workflows/ci-cd.yml)  [Mirrored in Jenkinsfile]
   ├── frontend-ci:        npm ci -> eslint (jsx-a11y) -> vitest -> vite build -> hex & palette gates
   ├── backend-ci:         requirements sync -> import api.index -> pytest (G4)
   ├── governance-scan:    full-repo secret/phone scan + .env guard
   └── terraform-validate: terraform fmt + init -backend=false + validate
   │ (on green push to master, once Vercel secrets are set)
   ▼
Vercel Hobby ($0/mo) — frontend/dist + api/index.py (uses api/requirements.txt)
```

---

## 2. One-Time Setup on Vercel Hobby ($0/mo)
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import `ankittomar9/my-portfolio`.
2. Vercel auto-detects [`vercel.json`](../vercel.json) (`cd frontend && npm ci && npm run build` + `api/index.py` with pinned [`api/requirements.txt`](../api/requirements.txt) + security headers).
3. Set environment variables in Vercel Project Settings (never commit secrets!):
   - `VITE_SITE_URL` = your live URL (e.g. `https://your-site.vercel.app`) — powers Open Graph, Twitter cards, and `<link rel="canonical">`.
   - `VITE_ENABLE_API` = `true` (only if you want live FastAPI health/contact/hit integration; keep `false` for zero-request pure static mode).
   - `PORTFOLIO_ENV` = `production` (disables `/api/docs` publicly).
   - `ALLOWED_ORIGINS` = `https://your-site.vercel.app` (required on Render as well; `render.yaml` uses `sync: false`).
   - `PORTFOLIO_ADMIN_TOKEN` + `METRICS_SALT` = strong random secrets for `/api/v1/admin/metrics` & `/api/v1/portfolio/command`.
   - Optional: `CONTACT_WEBHOOK_URL` (Formspree / webhook) and `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (persistent serverless metrics).
   - Optional private analytics (zero public counter): `VITE_VERCEL_ANALYTICS=true` or `VITE_CF_ANALYTICS_TOKEN=<token>`.
4. Verify live health endpoint:
   ```bash
   curl -i https://your-site.vercel.app/api/v1/health
   # Expect HTTP 200 {"mode":"FASTAPI_LIVE", ...}
   ```

> **Note on serverless rate limits:** FastAPI's in-memory sliding-window limits (contact: `5/min`, hit: `30/min`) reset per cold start. For durable protection against bot bursts, attach a custom domain (e.g. your free GitHub Student Pack `.me` domain) on Cloudflare Free and enable `enable_cloudflare = true` in [`infra/terraform/`](../infra/terraform/README.md).
