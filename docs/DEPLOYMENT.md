# Zero-Cost Deployment Guide ($0/month)

This portfolio is architected to load instantly and cost **$0/month** forever.

## Option A — Vercel Hobby (Recommended: Frontend + FastAPI Serverless in ONE repo)
1. Push your `feat/retro-gaming-portfolio` branch (and merge via `--no-ff` to `master` once reviewed).
2. Go to [vercel.com](https://vercel.com), click **Add New Project**, and import `ankittomar9/my-portfolio`.
3. Vercel automatically reads [`vercel.json`](../vercel.json):
   - Builds `frontend/dist` (`React 19 + Vite + Tailwind v4`)
   - Serves FastAPI endpoints `/api/v1/*` and `/go/*` via [`api/index.py`](../api/index.py) on the free Hobby plan!
4. Add environment variables in Vercel Project Settings (never commit secrets!):
   - `ALLOWED_ORIGINS` = `https://your-domain.vercel.app` (or custom `.me` domain)
   - `CONTACT_WEBHOOK_URL` = Formspree / webhook URL (optional)
   - `PORTFOLIO_ADMIN_TOKEN` = only if you want remote authenticated edits (note: serverless FS is read-only; edit via `export` -> commit `data/portfolio.json` for permanent updates!)

## Option B — Pure Static (GitHub Pages / Cloudflare Pages / Netlify — Zero Cold Starts)
- Build command: `cd frontend && npm ci && npm run build`
- Publish directory: `frontend/dist`
- The site automatically detects static mode (`STATIC $0`), falls back to direct HTTPS links, and keeps the live command terminal (`localStorage` + JSON export) 100% functional.

## Option C — Render Free Tier (Standalone FastAPI Backend)
- Import repo using [`render.yaml`](../render.yaml) as a Render Blueprint ($0 Free Web Service).
- Note: Free web services sleep after inactivity; our React SPA gracefully stays instant using bundled `data/portfolio.json`.

## GitHub Student Developer Pack Perks You Can Use
- **Namecheap**: Free `.me` domain for 1 year + SSL -> point it straight to Vercel!
- **Heroku**: Optional credits (note: Heroku has no permanent free tier once credits expire, so Vercel Hobby / GitHub Pages stays safer for $0 forever hosting).
- **DigitalOcean / Azure**: Great later if you ever deploy heavy live demos like **AI Interview OS** sandboxes.

## Quick Local Run
```bash
# Terminal 1 — Frontend (:5173)
cd frontend
npm install
npm run dev

# Terminal 2 — Optional FastAPI Backend (:8000)
python -m uvicorn backend.main:app --reload --port 8000
```
