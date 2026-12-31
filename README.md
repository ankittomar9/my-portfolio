# ANKIT.DEV — Retro Gaming Portfolio

A fast, editable, retro gaming developer portfolio built with **React 19 + Vite + TypeScript + Tailwind CSS v4**, an optional **$0-hostable Python/FastAPI backend**, and the **G1–G10 multi-agent `collab/` governance** carried over from **GateLMS** and **AI Interview OS**.

## Features
- **3 Live Switchable Retro Themes** (instant `data-design` CSS token engine, FOUC-proof, `localStorage`-persisted, zero hardcoded component colors):
  1. **CRT Arcade** (Dark Neon — phosphor green, arcade amber, coin magenta, toggleable scanlines) → paired layout: `arcade`
  2. **16-Bit Midnight** (Cyber Cyan — indigo, cyan, plasma violet, neon rose) → paired layout: `bento`
  3. **Retro Handheld** (Light Olive/Cream — Game Boy dot-matrix manual) → paired layout: `editorial`
- **Project Tiering**:
  - **Flagship Boss Projects**: `AI Interview OS` (open-source evaluation harness, 116 test files / 681 cases / 2,605 assertions) & `GateLMS` (Kotlin + Spring Boot 3.4 + React 19 + 4 themes + BYOK AI Studio + OpenPDF workbook compiler)
  - **Side-Quests (Learning Projects)**: Fitness Management System, Patient Management System, Microservices E-Commerce Platform
- **Editable Command Console (`Ctrl+K` / `>_ CMD`)**: Live-edit bio/links/themes/layouts, unlock achievements, add learning quests or skills, export/import `portfolio.json`, or trigger the hidden Konami Code!
- **Optional Zero-Cost FastAPI Backend (`backend/` + `api/index.py`)**: Fast `/go/*` redirects, `/api/v1/portfolio`, fail-closed `/api/v1/portfolio/command`, and honest `/api/v1/contact`.
- **Multi-Agent Governance (`collab/`)**: `AGENTS.md`, `GEMINI.md`, `SPEC.md`, `.agents/rules/branch-hygiene.md`, and isolated `collab/{gemini,z,qwen,operator}/` folders.

## Quick Start
```bash
# Frontend (:5173)
cd frontend && npm install && npm run dev

# Optional FastAPI Backend (:8000)
python -m uvicorn backend.main:app --reload --port 8000
```

## Verification Gates
```bash
# Frontend tests & production build
cd frontend && npm test -- --run && npm run build

# Backend tests (Honest-Judge G4)
python -m pytest backend/tests
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for **$0/month** deployment on Vercel, GitHub Pages, or Render Free Tier (plus GitHub Student Developer Pack tips).
