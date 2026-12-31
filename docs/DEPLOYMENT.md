# Zero-Cost Deployment, CI/CD & Private Analytics Guide ($0/month)

This portfolio is engineered for **automatic deploy on every commit**, **bot resilience**, **private owner-only traffic visibility**, and **$0/month hosting cost**.

---

## 1. Automated CI/CD Pipeline Architecture
```text
git push (feat/* or master)
   │
   ▼
GitHub Actions (.github/workflows/ci-cd.yml)  [Mirrored in Jenkinsfile]
   ├── frontend-ci:        npm ci -> vitest -> tsc+vite build -> hex-color purge gate
   ├── backend-ci:         pytest backend/tests (Honest-Judge G4)
   ├── governance-scan:    G5 secret/phone leak scan + .env guard
   └── terraform-validate: terraform fmt + init -backend=false + validate
   │ (on green push to master)
   ▼
Vercel Hobby ($0/mo) — frontend/dist + api/index.py FastAPI serverless
   │ (optional free custom domain from GitHub Student Pack)
   ▼
Cloudflare Free Proxy — DNS, SSL, Bot Rate-Limiting WAF & Private Web Analytics
```

> **Why not host a live Jenkins server or Railway?**
> - **Jenkins** requires an always-on Java VM ($5–$20/mo). We keep [`Jenkinsfile`](../Jenkinsfile) as an enterprise mirror showcase while **GitHub Actions** runs production CI/CD for **$0/mo**.
> - **Railway** is usage-based after trial credits; continuous bot hits can drain credits. **Vercel Hobby** and **Cloudflare Pages** keep static/edge traffic at **$0/mo**.

---

## 2. One-Time Setup for Auto-Deploy on Every Commit

### Step 1 — Vercel Hobby ($0/mo)
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import `ankittomar9/my-portfolio`.
2. Vercel auto-detects [`vercel.json`](../vercel.json) (`frontend/dist` + `api/index.py`).
3. Every push to `feat/*` gets a **preview URL**, and every merge to `master` **auto-deploys to production** within ~30–60 seconds.
4. *(Optional CLI deploy from GitHub Actions)*: Add GitHub repo secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` to activate the `deploy-vercel` job.

### Step 2 — Private Owner-Only Analytics (Zero Public Counter)
Nothing is displayed publicly to visitors, and no cookie banner is needed. Pick one or combine:
- **Vercel Web Analytics (fastest):** Toggle **Analytics → Enable** in your Vercel dashboard and set env var `VITE_VERCEL_ANALYTICS=true`. View hits privately inside Vercel.
- **Cloudflare Web Analytics (strongest against bots):** Enable on your Cloudflare dashboard, copy the token, and set env var `VITE_CF_ANALYTICS_TOKEN=<token>`.
- **FastAPI Token-Gated Metrics (`GET /api/v1/admin/metrics`):**
  - Set `PORTFOLIO_ADMIN_TOKEN` and `METRICS_SALT` in Vercel env vars.
  - Set `VITE_ENABLE_API=true` to send silent hits to `POST /api/v1/hit`.
  - Optionally add free **Upstash Redis** (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) for persistent counts across serverless cold starts.
  - Query privately:
    ```bash
    curl -H "X-Admin-Token: $PORTFOLIO_ADMIN_TOKEN" https://your-domain.vercel.app/api/v1/admin/metrics
    ```
  - Returns aggregate `humanHits`, `botHits`, `uniqueDailyVisitors` (salted SHA-256 hash — **no raw IPs stored**), `topPaths`, `topReferrers`, and `redirectClicks` (`/go/github`, `/go/linkedin`).

### Step 3 — Infrastructure as Code (Terraform, $0/mo)
See [`infra/terraform/README.md`](../infra/terraform/README.md).
- Validated automatically on every push in GitHub Actions.
- Enable Cloudflare DNS + Bot Rate-Limiting WAF (`20 req/min` on `/api/v1/contact` & `/api/v1/admin/*`) by setting `enable_cloudflare = true` once you point your **GitHub Student Pack `.me` domain** (Namecheap) to Cloudflare.

---

## 3. GitHub Student Developer Pack Perks You Can Use
- **Namecheap**: Free `.me` domain (1 year) + SSL → wire through Cloudflare Free DNS to Vercel.
- **Vercel / GitHub Pages**: $0 forever hosting with zero surprise bills.
- **DigitalOcean / Azure**: Save credits for heavy container demos (like **AI Interview OS** sandboxes).
