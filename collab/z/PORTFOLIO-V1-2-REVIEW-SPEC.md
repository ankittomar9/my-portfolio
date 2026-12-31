# [PORTFOLIO-V1.2-AUDIT] Architect Review & Single Executable Spec (V1.3 / V2.0)

- **Author**: Architect Reviewer (Review Lane — intended destination: `collab/z/PORTFOLIO-V1-2-REVIEW-SPEC.md`)
- **Date**: 2026-12-31
- **Repository**: `https://github.com/ankittomar9/my-portfolio`
- **Base Commit**: `55ba268` (`master`, merged from `feat/retro-gaming-portfolio` @ `07d8009`)
- **CI Run Inspected**: GitHub Actions run `52982069731` (all 5 jobs green — *deploy step was skipped*)
- **Verdict**: `CHANGES_REQUESTED`

> **How to use this document:** This is the **single, complete specification** for Gemini to execute on a fresh branch (`fix/portfolio-v1-3-audit-remediation`) without needing follow-up prompts. No application code was modified during this review.
>
> **Important Note on `collab/` Upload:** This sandbox had public **read** access to `my-portfolio` (code, commit history, CI logs, all 54 public repos, and all 8 screenshots in `docs/media/`), but **no write/push credentials** (`GIT_TERMINAL_PROMPT=0` failed with no auth). Commit this file to `collab/z/PORTFOLIO-V1-2-REVIEW-SPEC.md` via a branch (per Rule G9).

---

## 1. Executive Summary & Honest Scorecard

The retro gaming aesthetic across all 3 themes (`arcade`, `cyber`, `handheld`), token-based CSS architecture (0 hardcoded hex literals outside `index.css` and `DesignContext.tsx`), G5 secret hygiene (0 leaked secrets/phones), and core content structure are genuinely impressive.

However, a deep audit of the source code, backend, CI/CD, Terraform, live GitHub metadata, and all 8 Playwright screenshots uncovered **18 concrete defects** — including a broken Vercel Python deployment layout, a write-only Upstash Redis analytics bug that reports `"UPSTASH_REDIS"` while only reading in-memory RAM, a fake-green CI deploy step (`404` on the documented Vercel URL), **3 public GitHub repositories falsely hidden or unlinked** (including flagship **GateLMS**), prototype/validation gaps, missing mobile navigation, missing OG/SEO cards, and visible UI/copy leaks.

| Pillar (per `collab/AUDIT-PROTOCOL.md`) | Status | Summary |
|---|---|---|
| **P1: Build & Deployment Readiness** | **FAIL** | Vercel URL returns `404`; GitHub Deployments = `0`; `backend/requirements.txt` missing at root/api for Vercel Python; `vercel.json` uses `npm install` & lacks security headers; legacy CRA app still sits at repo root. |
| **P2: Theme, Layout & Visual Craft** | **PARTIAL** | All 3 themes look crisp and hex-gate passes (`0 matches`). However: CTA wraps orphan `Email` button on 2/3 themes, duplicate `CMD` buttons, no mobile nav menu (`<1024px`), `STATIC $0` badge confuses recruiters, unbalanced Experience/Sidebar gap, `scroll-mt` missing for sticky header. |
| **P3: Command Engine, Security & Tests** | **PARTIAL** | Core G4 suite exists, **but**: `in` operator allows editing inherited prototype properties (`meta.toString`), `validateImportedPortfolio` crashes on `null` & skips nested URL/array/prototype validation, `PortfolioContext` has stale `overrideCount` closure & re-reads `localStorage` on every render. G3 reports still say `assertions = n/r`. |
| **P4: Backend & Analytics Integrity** | **FAIL** | `GET /api/v1/admin/metrics` reports `storageMode: "UPSTASH_REDIS"` while reading only in-memory `deque`; `/go/{target}` never writes to Redis; `_is_safe_url` accepts `http:evil` with empty host; `request.client.host` hashes proxy IP instead of real client IP; unbounded Redis key cardinality on `/api/v1/hit`; `/api/v1/contact` logs raw `clientIp` despite "zero raw IPs" copy. |
| **P5: Content Accuracy, SEO & Privacy** | **PARTIAL** | Zero secrets/phone numbers leaked (G5 PASS). **However**: `GateLMS`, `patient-management`, and `AdvanceEcommerce` are **PUBLIC** on GitHub but marked private/unlinked! Internal dev jargon leaks to recruiters (`Flagship rebuild planned.`, `UPDATE LINKS IN 1 COMMAND`, `Antigravity career blueprint`, `v1.0` shell banner). Zero OG/Twitter meta tags, favicon, `robots.txt`, `sitemap.xml`, JSON-LD, Resume PDF, or Copy Email button. |

---

## 2. Detailed Findings (Evidence-Backed)

### P0 — Deployment & Truthfulness Blockers (Fix First)

1. **Fake-Green Auto-Deploy Claim & Live Site `404`**
   - **Evidence**:
     - GitHub API `/deployments` returns `0`.
     - CI job `Deploy to Vercel Production ($0 Hobby)` (run `52982069731`) shows `conclusion: success`, yet step `Deploy production build via Vercel CLI` was **`skipped`** because `VERCEL_TOKEN`/`ORG_ID`/`PROJECT_ID` are unset.
     - `https://ankit-retro-portfolio.vercel.app` (referenced in `infra/terraform/variables.tf`) returns **HTTP `404`**.
     - `README.md`, `DevOpsSection.tsx`, and `docs/DEPLOYMENT.md` state *"Every commit updates the live site automatically via GitHub Actions → Vercel Hobby"*.
   - **Impact**: Directly violates Rule **G4 (Zero Fake Greens / Honest-Judge)**.

2. **Vercel Python Serverless Dependency Resolution Bug**
   - **Evidence**: `api/index.py` imports `from backend.main import app`, and `vercel.json` rewrites `/api/(.*)` and `/go/(.*)` to `/api/index.py`. However, **no `requirements.txt` or `pyproject.toml` exists at repo root or inside `api/`** — only `backend/requirements.txt`.
   - **Impact**: On Vercel Python Serverless deploy, `fastapi`, `pydantic`, and `httpx` will not be installed automatically, causing `ModuleNotFoundError` at runtime unless root/api `requirements.txt` is present.

3. **Factually Wrong Repository Visibility & Missing Public Links**
   - **Evidence** (verified via `https://api.github.com/users/ankittomar9/repos?per_page=100`, 54 public repos):
     - **`GateLMS`** → `https://github.com/ankittomar9/GateLMS` (**PUBLIC**), yet `data/portfolio.json` sets `"repoUrl": ""` and `BossProjects.tsx:126` renders **`PRIVATE / SEPARATE WORKSPACE REPO`**.
     - **`Patient Management System`** → `https://github.com/ankittomar9/patient-management` (**PUBLIC**, gRPC + Spring Boot), yet `data/portfolio.json` sets `"repoUrl": ""`.
     - **`Microservices E-Commerce Platform`** → `https://github.com/ankittomar9/AdvanceEcommerce` (**PUBLIC**, Ecommerce with advance monitoring), yet `data/portfolio.json` sets `"repoUrl": ""`.
     - Bonus candidate to evaluate/add: `https://github.com/ankittomar9/Job-Search-Helper-` (**PUBLIC** — self-hosted job search & tailored resume/cover-letter builder).

---

### P1 — Security, Backend & State Bugs

4. **Upstash Redis Analytics is Write-Only (Dishonest `storageMode`)**
   - **Location**: `backend/main.py:200-241` & `backend/main.py:347-366`
   - **Details**:
     - `POST /api/v1/hit` writes counters to Upstash Redis via `_upstash_incr`.
     - `GET /go/{target}` calls `_record_event(...)` in memory only — **never calls `_upstash_incr`**.
     - `GET /api/v1/admin/metrics` reads **exclusively from in-memory `hit_events` deque** (`MAX_HIT_EVENTS = 1000`), never reads Redis — yet returns `"storageMode": "UPSTASH_REDIS"` whenever the env vars exist.
   - **Impact**: Serverless cold starts wipe all counts to `0` while falsely claiming persistent Redis storage.

5. **Proxy IP Hashing Collapse & Unbounded Redis Key Cardinality**
   - **Location**: `backend/main.py:167-178`, `backend/main.py:200-210`
   - **Details**:
     - Line 171 uses `request.client.host`. Behind Vercel/Cloudflare, this is the proxy IP, so unrelated visitors collide into the same daily hash (`uniqueDailyVisitors` breaks).
     - Line 207 writes `portfolio:path:{event['path']}` and `portfolio:ref:{event['referrer']}` with zero allowlist — any attacker can send random paths to blow up Redis keys/memory (denial-of-wallet/quota).
     - `infra/terraform/main.tf:74` rate-limits only `/api/v1/contact` and `/api/v1/admin`, leaving **`/api/v1/hit` completely unprotected**.

6. **URL Validation Bypass (`http:evil`)**
   - **Location**: `backend/main.py:124-131`
   - **Details**: `return parsed.scheme.lower() in allowed and bool(parsed.netloc or parsed.path)` accepts `"http:evil"` or `"https:foo"` (empty `netloc`, non-empty `path`). `http`/`https` MUST require `bool(parsed.netloc)` and a valid hostname; only `mailto:` should allow empty `netloc` (and should validate basic email shape).

7. **Privacy Copy Mismatch on `/api/v1/contact`**
   - **Location**: `backend/main.py:298`
   - **Details**: Public UI claims *"zero raw IPs stored"*, while `POST /api/v1/contact` saves raw `"clientIp"` into `data/inbox.jsonl` and forwards it to `CONTACT_WEBHOOK_URL`. Replace with daily salted hash or remove `clientIp` unless explicitly documented.

8. **Prototype Property Leak in `commandEngine.ts` (`in` Operator)**
   - **Location**: `frontend/src/lib/commandEngine.ts:129` & `144`
   - **Details**: `if (!(fieldKey in metaRecord))` and `if (!(fieldKey in socialRecord))` match inherited `Object.prototype` properties (`toString`, `valueOf`, `hasOwnProperty`, `toLocaleString`). Running `set meta.toString "broken"` passes validation! Use `Object.prototype.hasOwnProperty.call(...)` and an explicit key allowlist.

9. **`validateImportedPortfolio` Runtime Crash & Incomplete Validation**
   - **Location**: `frontend/src/lib/commandEngine.ts` (`validateImportedPortfolio`)
   - **Details**:
     - If imported JSON has `"social": null` or `"social": "bad"`, `social[urlKey]` throws an uncaught `TypeError` instead of returning `{ ok: false }`.
     - Does not check `Array.isArray(...)` for `bossProjects`, `sideQuests`, `skills`, `achievements`, `experience`.
     - Does not validate `repoUrl`/`demoUrl` inside `bossProjects` or `sideQuests`.
     - Does not recursively reject `__proto__`, `constructor`, or `prototype` keys in imported JSON.
     - Does not validate `meta.email`, `meta.level`, `meta.xp`, `meta.xpMax` types/bounds.

10. **`PortfolioContext.tsx` Stale Closure, Repeated Storage Parse & Unconditional PROD Fetch**
    - **Location**: `frontend/src/context/PortfolioContext.tsx:31`, `49`, `72`, `101`, `115`
    - **Details**:
      - Line 49 calls `loadInitialPortfolio()` on **every render** instead of lazy `useState(() => loadInitialPortfolio())`.
      - Lines 101 & 115 read `overrideCount` from closure inside `updatePortfolio`/`replacePortfolio` — back-to-back updates in the same tick drop counts and write stale values to `localStorage`.
      - Line 72 probes `/api/v1/health` unconditionally when `import.meta.env.PROD` is true, causing guaranteed `404` console noise on pure static hosts (e.g., GitHub Pages or Vercel without API).

11. **CI Secret Scan Coverage Gaps & Non-Reproducible Vercel Build**
    - **Location**: `.github/workflows/ci-cd.yml`, `vercel.json:2`, `Jenkinsfile`
    - **Details**:
      - `governance-scan` only checks `data/ frontend/src/ backend/ collab/ docs/ infra/` — misses `README.md`, `api/`, `frontend/index.html`, `AGENTS.md`, `SPEC.md`, `GEMINI.md`, and legacy `src/`/`public/`.
      - Secret regex misses AWS keys (`AKIA[0-9A-Z]{16}`), private keys (`-----BEGIN .*PRIVATE KEY`), and Vercel/Slack tokens.
      - `vercel.json:2` runs `npm install` instead of `npm ci` and defines **zero HTTP security headers** (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`).
      - `infra/terraform/main.tf` omits declarations for `PORTFOLIO_ADMIN_TOKEN`, `METRICS_SALT`, `CONTACT_WEBHOOK_URL`, `UPSTASH_REDIS_REST_*`, `VITE_CF_ANALYTICS_TOKEN`, and `VITE_VERCEL_ANALYTICS`.

12. **Dead Legacy Create React App Files at Repo Root**
    - **Location**: `/package.json`, `/package-lock.json`, `/src/`, `/public/`, `/tailwind.config.js`, `/tsconfig.json`, `/README.old.md`
    - **Details**: Outdated CRA 5.0.1 / React Scripts / TS 4.9.5 / Tailwind v3 / `@types/node 16` app coexists beside `frontend/` (Vite 6 / React 19 / TS 5.8 / Tailwind v4). Triggers false-positive Dependabot alerts, confuses reviewers, and obscures repo architecture.

---

### P2 — Visual, UX, Accessibility & SEO Defects (From Screenshot + Code Review)

13. **Zero Mobile Navigation Menu (`< 1024px`)**
    - **Location**: `frontend/src/components/Header.tsx`
    - **Details**: `<nav className="hidden lg:flex">` hides all 7 navigation links on tablets and phones with no drawer/hamburger menu fallback.

14. **Sticky Header Covers Section Headings on Anchor Click**
    - **Location**: All `<section id="...">` elements across `HeroSection`, `BossProjects`, `SideQuests`, `SkillsAndStats`, `AchievementsAndLog`, `DevOpsSection`, `ContactSection`.
    - **Details**: Missing `scroll-mt-20` (or CSS `scroll-padding-top: 5rem` on `html`). Clicking nav links scrolls titles behind the sticky header.

15. **Visual & Layout Polish Caught in Screenshots (`1440×900`)**
    - **Hero CTA orphan wrap** (`theme-arcade-hero.png`, `theme-handheld-editorial.png`): `[Email]` wraps awkwardly alone onto a second row on `arcade` and `handheld` while fitting on one row in `cyber`.
    - **Duplicate `CMD` button**: Both sticky Header and floating bottom-right button show `>_ CMD` simultaneously on every screen. Hide the floating button when header is in view or replace with a compact `↑ TOP` / `CMD` scroll toggle.
    - **`STATIC $0` badge in brand header**: Confuses recruiters ("is this unfinished/free-tier toy?"). Move hosting cost note to `#devops` or make header show a clean availability dot or handle only.
    - **Side-Quests card imbalance** (`side-quests.png`): `Fitness` has a repo link; `Patient` and `E-Commerce` don't (even though both repos are public!), leaving awkward blank space inside `Patient` and misaligned tech chips.
    - **Experience sidebar empty void** (`experience-how-i-work.png`): Right column (`Education` + `Patch Notes`) stops halfway down, leaving a large empty dark void beside `Independent Engineering` and the `How I Work` cards. Make `How I Work` its own full-width strip (with heading `HOW I WORK`) and make the right column `lg:sticky lg:top-24 lg:self-start` (or balanced 2-column grid).
    - **Boss Projects status differentiation** (`boss-projects.png`): `ACTIVE BUILD` (GateLMS) uses the exact same green checkmark icon and color as `COMPLETED` (AI Interview OS). Give `ACTIVE BUILD` a distinct accent (`ds-accent-2` / amber/violet) icon.
    - **Marquee pause-on-hover missing**: Respect WCAG 2.2.2 (pause animation on hover/focus).

16. **Public Copy Leaks Internal Dev/Agent Notes**
    - **Locations**:
      - `ContactSection.tsx:121`: `"UPDATE LINKS IN 1 COMMAND: set social.linkedin \"https://linkedin.com/in/your-handle\""` — remove from public contact column (belongs in `README.md` or terminal `help`).
      - `data/portfolio.json:151`: `"(Flagship rebuild planned.)"` in E-Commerce summary.
      - `data/portfolio.json:366`: `"Antigravity career blueprint"` in public changelog.
      - `CommandTerminal.tsx:45`: `"ANKIT.DEV RETRO COMMAND SHELL v1.0 READY."` while `data/portfolio.json` says `schemaVersion: "1.1.0"` and `changelog[0]` says `"v1.2.0"` (`package.json` says `"1.0.0"`).
      - `data/portfolio.json` (`independent` role): `"(tool-based tasks, not an employer)"` reads slightly defensive — polish to crisp BGV-safe wording like `"Independent freelance technical contributor via Scaler's Taggr platform (project-based labs)"`.

17. **Accessibility Defects**
    - `BossProjects.tsx`: `<article onClick={...}>` is not keyboard accessible (no `role`, `tabIndex`, `onKeyDown`, or focus ring). Better: make selection button explicit or add accessible keyboard handling.
    - `CommandTerminal.tsx` & `ImportModal.tsx`: No focus trap, no focus restoration to trigger button on close, and `ImportModal` does not close on `Escape`.
    - `Header.tsx`: Theme/Layout popover menus do not close on `Escape` and lack `aria-controls`.
    - `SkillsAndStats.tsx`: `role="tab"` buttons lack `role="tabpanel"` / `aria-controls` linkage (or switch to `aria-pressed` filter buttons if no tabpanel exists).
    - `ContactSection.tsx`: In static mode, submitting a message returns green `ok: true` even though nothing was transmitted — change to honest neutral/info styling (`NOT_SENT_STATIC`) and offer a one-click **"Send via Email Client (prefilled)"** + **"Copy Email"** button.

18. **Missing SEO, Social Share Cards, Favicon & Core Recruiter Actions**
    - **Location**: `frontend/index.html`, `frontend/public/` (does not exist yet!)
    - **Missing**:
      - `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `twitter:card`, `twitter:image`, `<link rel="canonical">`.
      - `favicon.svg` / `favicon.ico` / `apple-touch-icon` (currently `404` on `/favicon.ico`).
      - `robots.txt` and `sitemap.xml` inside `frontend/public/`.
      - JSON-LD `Person` structured data script for Google rich snippets.
      - **Download Resume (PDF) button** (sanitize phone/private details before bundling, or link cleanly to hosted resume PDF) and **Copy Email** button with toast feedback.

---

## 3. High-Impact Upgrade Ideas ("How Good We Can Make It")

These turn a solid retro portfolio into a **standout Staff/Senior-caliber showcase**:

1. **Interactive Boss Case-Study Drawer (Architecture First)**: Clicking a Boss Project (or `"VIEW ARCHITECTURE"`) opens a sleek slide-over dossier modal with a crisp **inline SVG architecture diagram** (Spring Cloud + Judge0 CE + Prometheus/Grafana/Loki for AI Interview OS; Kotlin + Flyway + BYOK AI Studio + OpenPDF for GateLMS), key trade-offs, failure modes handled, real screenshots, and repo/demo links.
2. **True Layout Personality Across `arcade` / `bento` / `editorial`**: Right now, the hero & most sections look almost identical across the 3 layouts. Make:
   - `arcade` = classic 2-column cabinet HUD + framed stat rails.
   - `bento` = true asymmetric bento mosaic tiles (spanning hero stats, featured Boss card, quick stack card).
   - `editorial` = centered single-column cartridge manual (`max-w-4xl`), magazine-style serif/mono rhythm, numbered table of contents.
3. **Recruiter Fast-Track Strip (10-Second Scan)**: Add a compact **"At a Glance / Resume"** bar or toggle (`Recruiter Mode` vs `Arcade Mode` — or subtle top-hero actions: `Download Resume`, `Copy Email`, `Book/Contact`, `GitHub`, `LinkedIn`). Keep all 5 hero actions on **one clean horizontal line** at `1440px`.
4. **Live Project Filters & Optional `Job-Search-Helper-` Card**: Showcase `Job-Search-Helper-` (AI-assisted resume/cover-letter builder) as `LAB-04` or `SIDE-04` since recruiters love seeing tools that solve real workflow problems.
5. **Interactive Command Shell v2**:
   - Add `Tab` auto-complete for commands and section/theme names.
   - Add optional **`admin login` / `remote set`** mode calling `POST /api/v1/portfolio/command` only when `backendMode === 'FASTAPI_LIVE'` and operator provides token in memory (never stored in `localStorage`!).
   - Add `resume`, `copy email`, and `open <project>` commands.
   - Sync version constant from a single source (`package.json` or `data/portfolio.json` `schemaVersion`).
6. **Live Honest Build Badge & Real Deployment**: Once Vercel is connected, verify live URL + preview URLs, add an honest status check in CI (fail or warn explicitly — **never silently report "Deploy succeeded" when skipped!**), and embed a real live link in `README.md` and `metadata`.
7. **Screenshot Automation (`verify-screenshots` script)**: Include a small Playwright script in `scripts/` that captures **desktop `1440×900` + mobile `390×844`** across all 3 themes plus open modals (`CommandTerminal`, `CaseStudyDrawer`) so `docs/media/` stays fresh and regressions are caught automatically.
8. **Optional Simika Video / Recorded Walkthroughs**: Only add once Operator explicitly confirms the exact file path, NDA/privacy clearance, and hosting target (e.g., unlisted YouTube/Cloudflare Stream rather than committing large MP4s to git).

---

## 4. Single Executable Spec for Gemini (`V1.3 / V2.0`)

**Branch Requirement (Rule G9):**
```bash
git checkout master && git pull origin master
git checkout -b fix/portfolio-v1-3-audit-remediation
# Never commit directly to master. Merge via --no-ff only after ALL gates pass.
```

### Workstream A — Data Accuracy, Copy Cleanup & Public Repo Wiring
- **File**: `data/portfolio.json` (+ `frontend/src/types/portfolio.ts`)
  - Bump single unified version (`schemaVersion: "1.3.0"`, `changelog[0].version: "v1.3.0"`, sync `frontend/package.json` to `"1.3.0"`).
  - Set `bossProjects[id="gatelms"].repoUrl = "https://github.com/ankittomar9/GateLMS"` and `visibility = "OPEN SOURCE"`.
  - Set `sideQuests[id="patient-ms"].repoUrl = "https://github.com/ankittomar9/patient-management"`.
  - Set `sideQuests[id="ecommerce-ms"].repoUrl = "https://github.com/ankittomar9/AdvanceEcommerce"`.
  - Optional: add `sideQuests` entry for `https://github.com/ankittomar9/Job-Search-Helper-` (`LAB-04`) **only if** Operator approves; otherwise keep 3 labs all with working links (balanced row!).
  - Remove `(Flagship rebuild planned.)` from E-Commerce summary.
  - Remove `"Antigravity career blueprint"` from public `changelog` note; rephrase `independent` Taggr bullet cleanly while remaining strictly BGV-safe (freelance project-based labs, not an employer).
  - Add optional `architectureSummary` / `highlights` or `caseStudy` field on `bossProjects` for the interactive Case-Study Drawer.

### Workstream B — Backend & Analytics Hardening (`backend/main.py`, `api/`, `requirements.txt`)
- Create root `/requirements.txt` (or `/api/requirements.txt` referencing `-r ../backend/requirements.txt` — **verify Vercel Python installs `fastapi`, `pydantic`, `httpx`**; simplest & safest: put pinned deps in `/requirements.txt` and keep `backend/requirements.txt` pointing to `-r ../requirements.txt`, or duplicate with a CI check verifying parity).
- Fix `_is_safe_url(value, allow_mailto)`:
  - For `http`/`https`: require `bool(parsed.netloc)` and reject control chars/whitespace.
  - For `mailto:`: require valid `EMAIL_RE` on `parsed.path` (and `not parsed.netloc`).
- Fix client IP extraction for hashing behind proxies:
  - Read `cf-connecting-ip`, else first IP in `x-forwarded-for`, else `request.client.host`. Hash immediately with daily salt; never persist raw IP.
- Fix Upstash Redis persistence in `GET /api/v1/admin/metrics` and `GET /go/{target}`:
  - Create explicit `ALLOWED_HIT_PATHS` allowlist (normalize unknown paths to `"/_other"`) and truncate/validate referrer hostname regex (`^[a-z0-9.-]{1,120}$`) to prevent Redis key explosion.
  - Have `GET /go/{target}` call `_upstash_incr` (using `FastAPI BackgroundTasks` or `async def redirect_target`).
  - Have `GET /api/v1/admin/metrics` **actually read from Upstash Redis** (`MGET`/`SMEMBERS`/`SCARD` for date window) when configured; only report `storageMode: "UPSTASH_REDIS"` when the Redis read succeeds, else honestly report `"UPSTASH_FALLBACK_MEMORY"` (with `error` detail) or `"IN_MEMORY_EPHEMERAL"`.
- Fix privacy mismatch in `POST /api/v1/contact`:
  - Do NOT persist raw `clientIp` in `inbox.jsonl` or webhook payload (use `clientHash` with daily salt or omit completely).
- Add explicit `meta.email` validation in `POST /api/v1/portfolio/command` and use `dict` key allowlist (`ALLOWED_META_FIELDS`, `ALLOWED_SOCIAL_FIELDS`) instead of generic `in` checks.
- **Tests (`backend/tests/test_api.py`)**: Add honest-judge tests for:
  - `http:evil` and `mailto:not-an-email` → `400` FAIL.
  - `x-forwarded-for` hashing produces distinct daily hashes for distinct IPs behind a shared proxy.
  - Arbitrary `/api/v1/hit` path normalizes to `/_other` (bounded cardinality).
  - Redis unavailable/unset honestly returns `IN_MEMORY_EPHEMERAL` (never lies about `UPSTASH_REDIS`).
  - `POST /api/v1/contact` payload contains no raw IP (`127.0.0.1` / `testclient`).

### Workstream C — Frontend Security, State & Accessibility
- **`frontend/src/lib/commandEngine.ts`**:
  - Replace `fieldKey in metaRecord` / `socialRecord` with `Object.prototype.hasOwnProperty.call(...)` + explicit `ALLOWED_META_FIELDS` & `ALLOWED_SOCIAL_FIELDS` sets.
  - Validate `meta.email` format on `set meta.email`.
  - Harden `validateImportedPortfolio`:
    - Check non-null plain object for `meta` and `social`.
    - Check `Array.isArray(...)` for `bossProjects`, `sideQuests`, `skills`, `achievements`, `experience`, `education`, `changelog`.
    - Validate every `repoUrl`/`demoUrl` inside `bossProjects` and `sideQuests` (allow empty string `""` or `isSafeUrl(..., false)`).
    - Recursively scan object keys and reject `__proto__`, `constructor`, `prototype`.
  - Fix `isSafeUrl` to match backend (`http`/`https` require non-empty `hostname`; `mailto:` validates email).
- **`frontend/src/context/PortfolioContext.tsx`**:
  - Change `const initial = loadInitialPortfolio();` to lazy `useState<PortfolioData>(() => loadInitialPortfolio().data)` + single initializer (avoid running `localStorage.getItem` + `JSON.parse` on every render).
  - Fix `overrideCount` stale closure using functional state update `setOverrideCount((c) => { const nextCount = c + 1; persist(next, nextCount); return nextCount; })` (keep `persist` outside pure state updater or in a `useEffect`).
  - Change `/api/v1/health` probe to run **only** when `import.meta.env.VITE_ENABLE_API === 'true'` (no guaranteed 404 console error on static deployments!).
- **Tests (`frontend/src/lib/__tests__/commandEngine.test.ts` + component tests)**:
  - `set meta.toString "hack"` → `ok: false`.
  - `validateImportedPortfolio({ ...sample, social: null })` → `ok: false` (no crash).
  - `validateImportedPortfolio` with `bossProjects[0].repoUrl = "javascript:alert(1)"` → `ok: false`.
  - `validateImportedPortfolio` with nested `"__proto__"` key → `ok: false`.
  - `isSafeUrl("http:evil", false)` → `false`.
  - Back-to-back `updatePortfolio` calls increment `overrideCount` cleanly without dropping updates.
  - Contact form static mode shows honest non-sent notice (`STATIC_NOT_SENT`) + prefilled mailto + Copy Email works.

### Workstream D — Visual Polish, Mobile Nav, Layout Differentiation & Case-Study Drawer
- **`frontend/src/components/Header.tsx`**:
  - Add accessible **mobile navigation drawer/menu button** (`< lg`) with all 7 links + Escape close.
  - Remove `STATIC $0` badge from beside the brand handle (move hosting note to `#devops`).
  - Add `Escape` close + `aria-controls` on theme & layout dropdowns.
- **`frontend/src/index.css`**:
  - Add `scroll-padding-top: 5.25rem;` on `html` (sticky header offset).
  - Add `.ds-marquee-wrap:hover .ds-marquee { animation-play-state: paused; }` (WCAG 2.2.2).
  - Implement genuine visual differentiation for `[data-layout='editorial']` (centered `max-w-4xl` manual flow) and `[data-layout='bento']` (true multi-tile asymmetric grid).
- **`frontend/src/components/HeroSection.tsx`**:
  - Keep CTA row on **one clean line** on `1440px` across all 3 themes (`VIEW BOSS BUILDS`, `Copy Email`, `Resume PDF` when provided, `GitHub`, `LinkedIn`, compact icon/terminal trigger).
- **`frontend/src/components/CommandTerminal.tsx` & `ImportModal.tsx`**:
  - Update banner version dynamically from `data.schemaVersion` (stop hardcoding `v1.0`).
  - Add focus trap + restore focus to trigger button + `Escape` close for **both** modals.
  - Add `Tab` autocomplete for commands/themes/sections.
  - Hide duplicate floating `CMD` button on desktop when header `CMD` is visible (show floating button only after scrolling past hero, or only on mobile).
- **`frontend/src/components/BossProjects.tsx`**:
  - Fix GateLMS badge to read from `project.visibility` (`OPEN SOURCE`) with working `VIEW REPOSITORY` button (`https://github.com/ankittomar9/GateLMS`).
  - Visually distinguish `ACTIVE BUILD` (`text-ds-accent-2`, `Wrench`/`Sparkles` icon) from `COMPLETED` (`text-ds-ok`, `ShieldCheck`).
  - Add keyboard accessibility (`tabIndex`, `onKeyDown` or explicit button) and an interactive **`VIEW ARCHITECTURE`** Case-Study Drawer with clean **inline SVG architecture diagrams** for AI Interview OS & GateLMS (zero hardcoded hex — use `var(--ds-*)`!).
- **`frontend/src/components/SideQuests.tsx`**:
  - All 3 cards now show aligned `VIEW LAB REPO` links at the bottom (no blank void!).
- **`frontend/src/components/AchievementsAndLog.tsx`**:
  - Promote `How I Work` into its own balanced full-width 3-column strip with clear heading (`HOW I WORK`).
  - Fix the Experience / Sidebar void: make `Education` + `Dev Log` `lg:sticky lg:top-24 lg:self-start`, or place `Education` + `Dev Log` in a balanced bottom 2-column row under Experience.
- **`frontend/src/components/SkillsAndStats.tsx`**:
  - Switch filter buttons to `aria-pressed` (or wire proper `role="tabpanel"` + `aria-controls`).
- **`frontend/src/components/ContactSection.tsx`**:
  - Remove the `"UPDATE LINKS IN 1 COMMAND"` developer box from public UI.
  - Add **Copy Email** button with toast feedback (`COPIED`).
  - Add HTML5 validation + hidden honeypot field on the form.
  - In static mode, show honest neutral/amber notice (not green success!) + prefilled `"SEND VIA EMAIL CLIENT"` link.
- **`frontend/index.html` & `frontend/public/`**:
  - Add `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `twitter:card`, `twitter:image`, canonical URL, JSON-LD `Person` schema.
  - Add `frontend/public/favicon.svg`, `robots.txt`, `sitemap.xml`, and a `1200×630` `og-preview.png` generated from the hero screenshot.
  - Ensure **zero hardcoded hex outside `index.css` and `DesignContext.tsx`** (meta `theme-color` in HTML is fine).

### Workstream E — Repo Hygiene, CI/CD Honesty, Security Headers & Terraform
- **Remove legacy CRA files** from repo root (`src/`, `public/`, root `package.json`, `package-lock.json`, `tailwind.config.js`, `tsconfig.json`, `README.old.md`) **after** confirming git history preserves them and nothing in `vercel.json` / `ci-cd.yml` references them (keep the git branch history intact per G9!).
- **`vercel.json`**:
  - Switch `npm install` → `npm ci`.
  - Add `headers` block: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and a baseline `Content-Security-Policy` allowing Google Fonts & Cloudflare/Vercel beacons only.
- **`.github/workflows/ci-cd.yml` (+ `Jenkinsfile` mirror)**:
  - Expand `governance-scan` to cover **all tracked text files** (`git grep` with no narrow path filter, excluding only binary `docs/media/`).
  - Add regex checks for `AKIA[0-9A-Z]{16}`, `-----BEGIN .*PRIVATE KEY`, `vercel_[A-Za-z0-9_]{20,}`, `xox[baprs]-`.
  - Add explicit warning/annotation (or separate `deploy-status` output) when Vercel secrets are unset so CI **never looks like a completed production deploy when it actually skipped**.
  - Check root `requirements.txt` exists and stays in sync with `backend/requirements.txt`.
- **`infra/terraform/main.tf`**:
  - Add `/api/v1/hit` to the Cloudflare rate-limit ruleset (`60 req/min` per IP+colo).
  - Document optional sensitive env vars (`PORTFOLIO_ADMIN_TOKEN`, `METRICS_SALT`, `CONTACT_WEBHOOK_URL`, `UPSTASH_*`, `VITE_CF_ANALYTICS_TOKEN`, `VITE_VERCEL_ANALYTICS`) in `variables.tf` / `README.md`.
- **Update `docs/DEPLOYMENT.md` & `README.md`**:
  - Replace claimed live URL until Vercel actually returns HTTP `200`, and show exact 1-time steps for Operator to connect Vercel Hobby + GitHub secrets.
  - Refresh `docs/media/` screenshots with **both desktop `1440×900` and mobile `390×844`** views across all 3 themes + Case-Study Drawer.

---

## 5. Verification Gates & Exit Criteria (Before Merging to `master`)

Gemini must attach all exact receipts in `collab/gemini/PORTFOLIO-V1-3-REPORT.md`:

1. **G1 Clean Build**: `cd frontend && npm ci && npm run build` exits `0`.
2. **G3 4-Number Test Metrics**: Report exact `files / test-cases / assertions / failures` for **both** Vitest and pytest (use Vitest/pytest assertion counting or explicit counter; document cleanly if runner does not emit assertion totals).
3. **G4 Honest-Judge Tests**: Every bug fix above has a known-good (`PASS`) **and** deliberate-fail (`FAIL`) test — specifically: `meta.toString`, `social: null` import, nested `__proto__` import, `bossProjects.repoUrl = "javascript:..."`, `http:evil`, proxy `x-forwarded-for`, Redis fallback honesty, `/api/v1/contact` raw-IP absence, static-mode honest message status.
4. **G5 Full-Repo Secret Scan**: `0 matches` across **all** tracked text files (not just 6 folders).
5. **Hex Color Purge Gate**: `0 matches` in `frontend/src/**/*.{ts,tsx}` outside `DesignContext.tsx` swatches and `__tests__/`.
6. **Vercel Python Check**: Root `/requirements.txt` present and `python3 -c "import api.index"` succeeds cleanly in a clean venv with only those requirements.
7. **Live Browser QA (Playwright)**: Capture & visually inspect:
   - Desktop `1440×900`: `arcade`, `cyber` (`bento`), `handheld` (`editorial`), Boss Projects + Case-Study Drawer, Side-Quests (3 aligned repo links), Experience + How I Work (no void!), DevOps, Contact (no dev hint), Command Terminal.
   - Mobile `390×844`: Header with working hamburger drawer, Hero (zero horizontal overflow), Boss Projects.
   - Console errors = `0` in pure static mode (no aborted `/api/v1/health` 404!).
8. **Deployment Honesty Check**: Either live Vercel URL returns HTTP `200` (including `/api/v1/health` returning JSON when API enabled) OR `README.md` / `DevOpsSection.tsx` clearly mark auto-deploy as `PENDING VERCEL CONNECTION` rather than claiming it is live.
9. **G9 Branch Hygiene**: All commits on `fix/portfolio-v1-3-audit-remediation`, merged with `--no-ff`, branch retained permanently.

---

## 6. Operator Checkpoints (Only Things Requiring Human Action)

1. **Connect Vercel Hobby** to `ankittomar9/my-portfolio` (or provide `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` in GitHub Repo Secrets) so `https://ankit-retro-portfolio.vercel.app` stops returning `404`.
2. **Confirm Resume PDF** (sanitized — no phone number/private address if public!) if you want a `Download Resume` button bundled in `frontend/public/`.
3. **Confirm whether to include `Job-Search-Helper-`** on the portfolio (`LAB-04`).
4. **Confirm Simika video** (exact file + privacy/NDA clearance) — do **not** commit large MP4 recordings directly to git.
