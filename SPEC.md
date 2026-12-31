# SPEC.md — Retro Gaming Portfolio v1.0 (Single Source of Truth)

**Status:** Approved by Operator (Kickoff 2026-12-31)
**Branch:** `feat/retro-gaming-portfolio`
**Cost Target:** $0/month (Static SPA + optional zero-cost Python/FastAPI serverless or free tier)

## 1. Core Experience
A fast, responsive, retro gaming-inspired developer portfolio for **Ankit Singh Tomar** featuring:
- **3 Live Switchable Retro Themes** (GateLMS `data-design` token engine + paired layout switcher + FOUC guard + `localStorage` persistence):
  1. `arcade` — **CRT Arcade (Dark Neon)**: Deep CRT black, phosphor green, arcade amber, coin magenta, toggleable scanlines. Paired layout: `arcade`.
  2. `cyber` — **16-Bit Midnight (Cyber Cyan)**: Midnight indigo, electric cyan, plasma violet, neon rose. Paired layout: `bento`.
  3. `handheld` — **Retro Handheld (Light Olive/Cream)**: Warm Game Boy cream, olive LCD cards, deep dot-matrix ink, brick-red accent. Paired layout: `editorial`.
- **Independent Layout Switcher**: `arcade` (cabinet HUD), `bento` (cyberdeck grid), `editorial` (cartridge manual).
- **Project Tiering (Operator Directive)**:
  - **Flagship / Boss Projects**: `AI Interview OS` (open-source evaluation harness, 7 tracks, verified 4-number baseline) and `GateLMS` (Kotlin + Spring Boot 3.4 + React 19 + BYOK AI Studio + 4 live design systems + multi-agent governance).
  - **Learning / Side-Quest Projects**: `Fitness Management System`, `Patient Management System`, `Microservices E-Commerce Platform` — explicitly framed as hands-on microservices learning labs.
- **Editable Command Console (`>_` / `Ctrl+K`)**:
  - Live commands mutating state in real time (`help`, `theme`, `layout`, `scanlines`, `sfx`, `goto`, `set`, `add achievement`, `add quest`, `add skill`, `ls`, `stats`, `whoami`, `export`, `import`, `reset`, `status`, `konami`, `clear`).
  - Safe dot-path validation blocking prototype pollution (`__proto__`, `constructor`, `prototype`) and dangerous URL schemes (`javascript:`, `data:`).
  - Persists edits to `localStorage` in static mode, supports JSON export/import, and optionally syncs to FastAPI when `PORTFOLIO_ADMIN_TOKEN` is configured.
- **Optional Synthesized Chiptune SFX**: Pure Web Audio API (zero audio assets, muted by default).
- **Konami Code Easter Egg**: Unlocks a bonus trophy in the Trophy Cabinet.

## 2. Optional Zero-Cost Backend (`backend/` + `api/index.py`)
- Python 3.13 + FastAPI + Pydantic v2.
- `GET /api/v1/health` — runtime status & persistence mode.
- `GET /api/v1/portfolio` — serves canonical `data/portfolio.json`.
- `POST /api/v1/portfolio/command` — token-gated (`PORTFOLIO_ADMIN_TOKEN`, fails closed with `403` when unset/wrong).
- `POST /api/v1/contact` — validated inquiry endpoint with honest status (`DELIVERED_WEBHOOK` | `SAVED_LOCAL` | `NOT_CONFIGURED`).
- `GET /go/{target}` — clean 307 redirect for `github`, `linkedin`, `ai-interview-os`, `email`.
- Zero server cost via Vercel Python Serverless (`vercel.json` + `api/index.py`) or Render Free Tier (`render.yaml`).

## 3. Privacy & Security
- Phone number is excluded from `data/portfolio.json` and UI.
- `CPJavaLearning/` and `.docx` resume files remain untouched and gitignored.
- No wildcard CORS; no committed `.env` or secrets.

## 4. Verification Gates
1. `cd frontend && npm run build` exits 0 with zero TypeScript/Vite errors.
2. `cd frontend && npm test -- --run` passes all Vitest suites (G3 4-number metrics + G4 honest-judge tests).
3. `python -m pytest backend/tests` passes all FastAPI tests (G4 known-good + deliberate-fail).
4. Hardcoded-color purge gate: 0 matches for 6/8-digit hex literals (`#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])|#[0-9a-fA-F]{8}(?![0-9a-zA-Z_-])`) in `frontend/src/**/*.{ts,tsx}` outside `DesignContext.tsx` swatches and tests (all source colors use 6-digit hex convention), plus 0 banned Tailwind palette classes (`bg-black`, etc.).
5. Secret scan gate: 0 secrets, tokens, or phone numbers across all tracked text files.
6. Multi-theme visual verification in browser (Arcade, Cyber, Handheld + mobile 390px + Command Terminal + Case-Study Drawer).
