# ANKIT.DEV — Retro Gaming Portfolio

A fast, editable, retro gaming developer portfolio built with **React 19 + Vite + TypeScript + Tailwind CSS v4**, an optional **$0-hostable Python/FastAPI backend**, a **full DevOps CI/CD showcase**, and the **G1–G10 multi-agent `collab/` governance** carried over from **GateLMS** and **AI Interview OS**.

## Features
- **3 Live Switchable Retro Themes** (`data-design` token engine, FOUC-proof, `localStorage`-persisted, zero hardcoded component colors):
  1. **CRT Arcade** (Dark Neon — phosphor green, arcade amber, coin magenta, toggleable scanlines) → paired layout: `arcade`
  2. **16-Bit Midnight** (Cyber Cyan — indigo, cyan, plasma violet, neon rose) → paired layout: `bento`
  3. **Retro Handheld** (Light Olive/Cream — Game Boy dot-matrix manual) → paired layout: `editorial`
- **Project Tiering**:
  - **Flagship Boss Projects**: `AI Interview OS` (open-source evaluation harness, 116 test files / 681 cases / 2,605 assertions) & `GateLMS` (Kotlin + Spring Boot 3.4 + React 19 + 4 themes + BYOK AI Studio + OpenPDF workbook compiler)
  - **Side-Quests (Learning Projects)**: Fitness Management System, Patient Management System, Microservices E-Commerce Platform
- **Editable Command Console (`Ctrl+K` / `CMD`)**: Live-edit bio/links/themes/layouts, unlock achievements, add learning quests or skills, export/import `portfolio.json`, jump to sections (`goto devops`), or trigger the hidden Konami Code!
- **Full DevOps & CI/CD Showcase**:
  - [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml): Automated Vitest, Vite build, pytest, hardcoded hex-color purge, G5 secret/phone scan, `terraform validate`, and Vercel production deploy on push to `master`.
  - [`infra/terraform/`](infra/terraform/): Zero-cost IaC managing the Vercel project + optional Cloudflare DNS & bot rate-limit WAF rules.
  - [`Jenkinsfile`](Jenkinsfile): Enterprise declarative Jenkins mirror of all G1–G5 gates (production deploys use GitHub Actions → Vercel to stay at **$0/mo**).
- **Private Owner-Only Analytics (Zero Public Counter)**:
  - Cookieless hooks for **Cloudflare Web Analytics** (`VITE_CF_ANALYTICS_TOKEN`) & **Vercel Web Analytics** (`VITE_VERCEL_ANALYTICS=true`).
  - Token-gated FastAPI endpoints (`POST /api/v1/hit` + `GET /api/v1/admin/metrics`, `403` fail-closed) with User-Agent bot filtering, daily SHA-256 salted visitor hashes (no raw IPs), `/go/*` redirect tracking, and optional Upstash Redis persistence.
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
python -m pytest backend/tests -v

# Terraform validation (when terraform CLI is installed)
cd infra/terraform && terraform fmt -check -recursive && terraform init -backend=false && terraform validate
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for **$0/month** auto-deployment, private analytics dashboards, bot defense, and GitHub Student Developer Pack setup.
