# ANKIT.DEV — Retro Gaming Portfolio

> **Ankit Singh Tomar** · Backend, AI Systems & Production Reliability Engineer  
> LinkedIn: [linkedin.com/in/ankit-singh-tomar](https://www.linkedin.com/in/ankit-singh-tomar/) · GitHub: [github.com/ankittomar9](https://github.com/ankittomar9)

A fast, editable, retro gaming developer portfolio built with **React 19 + Vite + TypeScript + Tailwind CSS v4**, an optional **$0-hostable Python/FastAPI backend**, a **full DevOps CI/CD showcase**, and the **G1–G10 multi-agent `collab/` governance** carried over from **GateLMS** and **AI Interview OS**.

---

## Live Walkthrough Demo

![ANKIT.DEV Retro Gaming Portfolio Demo Tour](docs/media/portfolio-demo.gif)

- **Full HD Walkthrough Video (MP4, 28s, 1280×800):** [docs/media/portfolio-demo.mp4](docs/media/portfolio-demo.mp4)

---

## Theme Showcase (3 Live Switchable Retro Themes)

Zero hardcoded component colors — powered by CSS custom properties (`data-design`), FOUC-proof inline boot script, paired layouts, and `localStorage` persistence.

| CRT Arcade (`arcade` / HUD) | 16-Bit Midnight (`cyber` / Bento) | Retro Handheld (`handheld` / Editorial) |
| :---: | :---: | :---: |
| ![CRT Arcade Theme](docs/media/theme-arcade-hero.png) | ![16-Bit Midnight Theme](docs/media/theme-cyber-bento.png) | ![Retro Handheld Theme](docs/media/theme-handheld-editorial.png) |

---

## Section Gallery

| Flagship Boss Projects (`AI Interview OS` & `GateLMS`) | Learning Side-Quests (Practice Labs) |
| :---: | :---: |
| ![Boss Projects](docs/media/boss-projects.png) | ![Side Quests](docs/media/side-quests.png) |

| Experience & "How I Work" Principles | DevOps CI/CD Pipeline (`$0/mo`) |
| :---: | :---: |
| ![Experience and How I Work](docs/media/experience-how-i-work.png) | ![DevOps CI/CD](docs/media/devops-cicd.png) |

### Interactive Retro Command Shell (`Ctrl+K` / `CMD`)
![Command Shell Modal](docs/media/command-shell.png)

Try commands live: `help`, `theme arcade|cyber|handheld`, `layout arcade|bento|editorial`, `scanlines on|off`, `sfx on|off`, `goto boss|devops|contact`, `set meta.tagline "..."`, `add achievement`, `add quest`, `add skill`, `export`, `import`, `reset`, and the hidden `konami` Easter egg.

---

## Key Highlights
- **Project Tiering**:
  - **Flagship Boss Projects**: [AI Interview OS](https://github.com/ankittomar9/ai-interview-os) (116 test files / 681 cases / 2,605 assertions, Prometheus/Grafana/Loki, Judge0 CE + offline Docker Maven) & **GateLMS** (Kotlin + Spring Boot 3.4 + React 19 + 4 design presets + BYOK AI Studio + OpenPDF).
  - **Side-Quests (Learning Labs)**: [Fitness Management System](https://github.com/ankittomar9/FitnessManagementSystemUpdated), Patient Management System, and Microservices E-Commerce Platform.
- **Verified Experience**:
  - **Cognizant Technology Solutions (Oct 2021 – Jul 2024 · Macy's DCR):** 2M–4M daily financial POS transactions, 5–10 min P1 ack (<100 min resolution), 20% API latency cut, zero-downtime Oracle 11g SQL remediation, OCI/AWS migrations, Splunk/ELK/TIBCO/IBM MQ observability, rated **5/5** in 2022 & 2023.
  - **Independent Engineering & Technical Upskilling (Aug 2024 – Present):** AI Interview OS, GateLMS, Scaler Academy Java & Distributed Systems Certification (Oct 2024), and freelance technical lab contributions on Scaler's Taggr tool (4 approved tasks).
- **Full DevOps & CI/CD Showcase**:
  - [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml): Automated Vitest, Vite build, pytest, hardcoded hex-color purge, G5 secret/phone scan, `terraform validate`, and Vercel production deploy on push to `master`.
  - [`infra/terraform/`](infra/terraform/): Zero-cost IaC managing the Vercel project + optional Cloudflare DNS & bot rate-limit WAF rules.
  - [`Jenkinsfile`](Jenkinsfile): Enterprise declarative Jenkins mirror of all G1–G5 gates (production deploys use GitHub Actions → Vercel at **$0/mo**).
- **Private Owner-Only Analytics (Zero Public Counter)**:
  - Cookieless hooks for **Cloudflare Web Analytics** (`VITE_CF_ANALYTICS_TOKEN`) & **Vercel Web Analytics** (`VITE_VERCEL_ANALYTICS=true`).
  - Fail-closed FastAPI endpoints (`POST /api/v1/hit` + `GET /api/v1/admin/metrics`, HTTP `403` without `X-Admin-Token`) with User-Agent bot filtering, salted daily SHA-256 visitor hashes (zero raw IPs), `/go/*` click tracking, and optional Upstash Redis persistence.
- **Multi-Agent Governance (`collab/`)**:
  - `AGENTS.md`, `GEMINI.md`, `SPEC.md`, `.agents/rules/branch-hygiene.md`, and isolated `collab/{gemini,z,qwen,operator}/` lanes ready for Z.ai / Qwen / Operator review directly on `master`.

---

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

## Deployment & $0 Hosting
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for step-by-step **Vercel Hobby**, **Cloudflare Web Analytics**, **Terraform**, and **GitHub Student Developer Pack** setup.

---

## For Reviewing AI Agents (Z.ai / Qwen)
Please post independent review/audit files strictly in your assigned lane (Rule G8):
- `collab/z/<TASK-ID>-AUDIT.md` (Z.ai audit lane)
- `collab/qwen/<TASK-ID>-REVIEW.md` (Qwen review lane)
- `collab/gemini/` (Gemini execution reports: `PORTFOLIO-V1-REPORT.md`, `DEVOPS-CICD-REPORT.md`, `RELEASE-V1-2-MEDIA-REPORT.md`)
