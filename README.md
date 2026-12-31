# Ankit Singh Tomar — Backend, AI Systems & Production Reliability Engineer

> Flagship projects **AI Interview OS** and **GateLMS**, production experience managing **2M–4M daily financial transactions** at Cognizant (Macy's Financial Services), observability & SRE engineering, certifications, and direct contact.  
> LinkedIn: [linkedin.com/in/ankit-singh-tomar](https://www.linkedin.com/in/ankit-singh-tomar/) · GitHub: [github.com/ankittomar9](https://github.com/ankittomar9)  
> *Live URL:* Pending Vercel project connection (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md))

A fast, accessible, responsive portfolio built with **React 19 + Vite + TypeScript + Tailwind CSS v4** and an optional **$0-hostable Python/FastAPI backend** — styled with three switchable retro themes, an inline SVG architecture Case-Study Drawer, a printable one-page résumé view (`/#resume`), and an interactive command shell (`Ctrl/⌘ + K`).

---

## Theme Showcase (3 Live Switchable Themes)

Zero hardcoded component colors — powered by CSS custom properties (`data-design`), WCAG AA contrast tokens, FOUC-proof boot script, preserved manual layout overrides, and `localStorage` persistence.

| CRT Arcade (`arcade`) | 16-Bit Midnight (`cyber` / Bento) | Retro Handheld (`handheld` / Editorial) |
| :---: | :---: | :---: |
| ![CRT Arcade Theme](docs/media/theme-arcade-hero.png) | ![16-Bit Midnight Theme](docs/media/theme-cyber-bento.png) | ![Retro Handheld Theme](docs/media/theme-handheld-editorial.png) |

---

## Key Sections & Engineering Highlights
- **Flagship Projects (`#boss`)**:
  - **[AI Interview OS](https://github.com/ankittomar9/ai-interview-os)** — Distributed Technical Evaluation Platform (116 test files / 681 cases / 2,605 assertions, Prometheus/Grafana/Loki, Judge0 CE + offline Docker Maven, 3-provider failover).
  - **[GateLMS](https://github.com/ankittomar9/GateLMS)** — GATE CSE Study Engine & AI Studio (Java 21 + Spring Boot 3.4 + Maven + PostgreSQL 16 + React 19 + 4 live design presets + BYOK AI Studio).
  - Both include an interactive **Architecture Dossier Drawer** (`VIEW ARCHITECTURE`) with theme-adaptive inline SVG diagrams, problem/approach/result, and trade-offs.
- **Practice & Automation Labs (`#quests`)**:
  - [Fitness Management System](https://github.com/ankittomar9/FitnessManagementSystemUpdated) · [Patient Management System](https://github.com/ankittomar9/patient-management) · [Microservices E-Commerce Platform](https://github.com/ankittomar9/AdvanceEcommerce) · [Job Search Helper](https://github.com/ankittomar9/Job-Search-Helper-)
- **Printable Résumé (`/#resume`)**: One-page clean print view generated directly from `data/portfolio.json` (no private PDF committed).
- **Accessible & Mobile-First**: Mobile `MENU` sheet (`< lg`), Skills accordion (`< md`), token `:focus-visible` ring, full modal focus trapping/restoration, `≥ 12 px` text floor, ticker pause control, and WCAG AA contrast across all 3 themes.
- **CI/CD & Hardened Optional Backend**:
  - [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) (+ [`Jenkinsfile`](Jenkinsfile) mirror): ESLint (`jsx-a11y`), Vitest, Vite build, corrected 6/8-digit PCRE hex gate + self-test, Tailwind palette gate + self-test, pinned requirements sync (`requirements.txt` / `api/requirements.txt` / `backend/requirements.txt`), `import api.index`, pytest, extended full-repo secret scan, `terraform validate`, and pinned Vercel CLI deploy.
  - [`backend/main.py`](backend/main.py): Fail-closed admin endpoints, strict `http(s)://` host validation, contact honeypot + rate limits, honest Upstash Redis read/write with fallback mode, daily salted SHA-256 visitor hashes (random per-process salt fallback, zero raw IPs stored or forwarded), and `/api/docs` disabled in production.

---

## Quick Start
```bash
# Frontend (:5173)
cd frontend && npm ci && npm run dev

# Optional FastAPI Backend (:8000)
python -m uvicorn backend.main:app --reload --port 8000
```

## Verification Gates
```bash
cd frontend && npm run lint && npm run format:check && npm test -- --run && npm run build
python -c "import api.index; assert api.index.app is not None"
python -m pytest backend/tests -v
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for **$0/month** Vercel Hobby, Cloudflare Web Analytics, and Terraform setup.
