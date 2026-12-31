# AUDIT-PROTOCOL — Retro Portfolio Verification Pillars

Every milestone submitted to `my-portfolio` must pass these five verification pillars before acceptance.

## Pillar 1: Build & Compilation Integrity
- Frontend: `cd frontend && npm run build` (`tsc -b && vite build`) exits 0.
- Backend: `backend/main.py` imports cleanly with zero syntax errors.

## Pillar 2: Theme & Token Integrity (Zero Hardcoded Colors)
- All 3 themes (`arcade`, `cyber`, `handheld`) render cleanly with zero FOUC and persist in `localStorage`.
- Paired layout auto-switching (`arcade` / `bento` / `editorial`) works while preserving manual layout override.
- Zero hex literals in `frontend/src/**/*.{ts,tsx}` outside `DesignContext.tsx` swatches and `__tests__/`.

## Pillar 3: Command Engine Safety & Honest-Judge Tests (G3/G4)
- CLI commands mutate state accurately and validate dot-paths/URLs strictly.
- Rejects `__proto__`, `constructor`, `prototype`, unknown themes, malformed URLs (`javascript:`), and unauthorized backend commands (`403`).
- Four-number metrics (`files / test-cases / assertions / failures`) reported in `collab/gemini/`.

## Pillar 4: Content Accuracy & Privacy (G5)
- Flagship Boss Projects: **AI Interview OS** and **GateLMS**.
- Side-Quests clearly labeled as learning projects: Fitness, Patient, E-Commerce.
- Zero leaked phone numbers, `.env`, PATs, or personal files (`CPJavaLearning/`, `.docx`).

## Pillar 5: Zero-Cost Deployment Readiness
- Static SPA works instantly with zero backend dependency.
- `vercel.json`, `api/index.py`, and `render.yaml` enable $0 FastAPI hosting.
- `docs/DEPLOYMENT.md` clearly documents free hosting + GitHub Student Developer Pack options.
