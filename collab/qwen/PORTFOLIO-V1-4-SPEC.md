# [PORTFOLIO-V1.4] Independent Review of v1.2 + Consolidated Completion Spec

- **Author**: Qwen (Independent Reviewer)
- **Date**: 2026-12-31
- **Base Commit**: `55ba268` (master, "merge(portfolio): retro gaming portfolio v1.2 …")
- **Verdict**: **CHANGES_REQUESTED**
- **Document role**: Per Operator directive (2026-12-31), this single file is the **complete, self-contained governing spec** for the next execution round (task `PORTFOLIO-V1.4`). It consolidates and supersedes the `PORTFOLIO-V1.3` spec (Z.ai, 2026-12-31), which was circulated outside the repository and **never executed** — no `feat/portfolio-v1-3-completion` branch exists, and `collab/z/` contains only `.gitkeep`. Every V1.3 item below was independently re-verified on `55ba268` before inclusion; corrections to Z.ai's evidence are marked **[Qwen correction]**. New findings missed by both Gemini and Z.ai are marked **[Qwen new]** (Q1–Q10). Gemini does not need any other document to execute this round.

---

## 0. How to execute this spec (for Gemini)

1. Cut a fresh branch from `master`: `feat/portfolio-v1-4-completion` (G9). Never commit code to `master`. Merge only via `git merge --no-ff`; never delete branches.
2. Work through the work packages in §7 in order. Each package is one or more atomic commits.
3. Every **P0** item (§4 A) must be finished. **P1** items (§4 B and §4 C) are required unless the Operator strikes them in §6. **P2** items (§5) are optional and need Operator approval first.
4. Do not change anything in `collab/z/`, `collab/qwen/` or `collab/operator/` (G8). Do not rewrite `AGENTS.md`, `GEMINI.md` or `collab/AUDIT-PROTOCOL.md`. You **are** explicitly authorized to edit `SPEC.md` §4 (gate definitions, see A13/B8) and `data/portfolio.json` copy (Appendix D) as specified here.
5. Write the execution report to `collab/gemini/PORTFOLIO-V1-4-REPORT.md` using the §8 gate table, with G3 four-number metrics and G4 honest-judge cases.
6. Content changes in A12 / Appendix D are **copy rewrites, not fact changes**. Do not alter any experience metric, date, employer name, project claim, or skill level. The GateLMS stack discrepancy (D9) is an Operator decision — do not "fix" facts unilaterally.
7. Run the G5 secret scan over **all tracked files** (extended patterns, A13.5) before pushing any branch or collab artifact.
8. Items marked **[Qwen new]** carry the same acceptance discipline as the rest: known-good PASS + deliberate-fail FAIL tests (G4) wherever a validator or endpoint changes.

---

## 1. Verdict summary

| Area | Assessment |
|---|---|
| Build, types, tests | **Pass.** Reproduced exactly (§2). |
| Theming architecture | **Pass with one violation.** Token-only colours, FOUC guard and persistence work in all 3 themes — but both modal scrims use the banned Tailwind palette class `bg-black/75` (Q1), and switching theme destroys a manual layout override (A8). |
| Backend security posture | **Pass with gaps.** Fail-closed admin, no wildcard CORS, URL allowlists. Missing: spam protection on contact **and hit** endpoints (A7, Q2), predictable analytics salt fallback (Q3), webhook-path tests (B7). |
| Visual design | **Good.** All three themes look intentional and consistent on desktop and mobile. |
| Robustness | **Fail.** A malformed JSON import white-screens the whole site and survives reload (A1, verified with screenshot). Out-of-range numbers crash the `stats` command (A1 [Qwen+]). |
| Mobile experience | **Fail.** No navigation below 1024 px; page ≈ 14,800 px tall at 390 px; two command buttons, one undersized (A4). |
| Accessibility | **Fail.** Escape does not close popovers; dialogs lack focus management; 156 text elements under 12 px; contrast failures in 2 themes; the auto-moving ticker has no pause control (A6, A9, A10, Q6). |
| SEO / sharing | **Fail.** No favicon, robots, manifest, canonical, Open Graph, Twitter card, JSON-LD or noscript in the production build (A2). |
| Visitor-facing copy | **Needs work.** Internal governance jargon and owner instructions are rendered to recruiters; the full replacement inventory is Appendix D (A12). |
| Project proof | **Weak.** Zero images, zero demo links, zero résumé access on the site. GateLMS has a **public repo** that nobody linked — and its public snapshot partially contradicts the stated stack (Q5, D2/D9). |
| Deployment readiness | **Unproven and likely broken on Vercel.** No `requirements.txt` reachable by the Python function (A13). |
| Repository hygiene | **Needs cleanup.** 23 tracked legacy Create React App files remain at the repo root (A13). **[Qwen correction: Z.ai counted 20.]** |

---

## 2. What was verified and passed (re-run by Qwen on `55ba268`)

- `cd frontend && npm ci && npm run build` — exit 0. Output: `index-DdGbz2Mp.js` 317,307 B (96,183 B gzip), `index-w4pVIpsE.css` 25,319 B (5,679 B gzip). Matches the v1.2 report and Z.ai's audit.
- `npx vitest run` — **3 files / 12 test cases / 0 failures** (assertions n/r).
- `python3 -m pytest backend/tests -v` — **1 file / 6 test cases / 0 failures** (Python 3.13.13).
- Hex-colour gate (current regex, outside `DesignContext.tsx` and tests) — **0 matches**.
- Extended secret scan over **all tracked files** (phone, `ghp_`, `github_pat_`, `sk-`, `AKIA…`, `AIza…`, Slack/Discord webhooks, private-key headers) — **0 matches**. The single personal e-mail present is intended public contact data.
- Theme switch, FOUC guard, `localStorage` persistence, `prefers-reduced-motion` (marquee/blink stop) — work.
- Backend behaviour reproduced via pytest: health 200 `FASTAPI_LIVE`; admin endpoints fail closed 403; `/go/github` 307; contact honest statuses.
- Public repo existence (GitHub API): `ai-interview-os` (public, Java, pushed 2026-12-08), `GateLMS` (public, pushed 2026-11-14), `FitnessManagementSystemUpdated` (public). See Q5/D9 for the GateLMS content discrepancy.
- Working tree clean after all test runs (no test writes to tracked files).

---

## 3. Verified evidence (Qwen measurements on `55ba268`)

Method: headless Chromium via Playwright (Python) against `vite preview` of the production build at 1440×900 and 390×844; axe-core 4.10.2 injected locally (WCAG 2.0/2.1/2.2 A+AA tags). Screenshots in `collab/qwen/evidence/portfolio-v1-4/`.

| # | Measurement | Result |
|---|---|---|
| E1 | Files in `frontend/dist/` | 3 (`index.html`, one JS, one CSS). No favicon/robots/manifest/icons. |
| E2 | `GET /favicon.ico` | 404. `/robots.txt`, `/site.webmanifest`, `/og-image.png`, `/manifest.json` → 200 `text/html` (SPA fallback). |
| E3 | `<head>` metadata | No canonical, icon, manifest, `og:*`, `twitter:*`, JSON-LD, `<noscript>`. |
| E4 | `<title>` | `ANKIT.DEV // Retro Gaming Portfolio` (no full name, no role). |
| E5 | Meta description | Leads with "Retro Gaming Developer Portfolio" — reads as a game developer's portfolio. |
| E6 | Malformed import (Appendix A payload) | Accepted → `Uncaught TypeError: Cannot read properties of undefined (reading 'toLocaleString')` → `#root` empty → **still empty after reload**; bad data kept in `localStorage`. Screenshot: `crash-after-reload.png` (blank grid). |
| E7 | Theme switch after manual layout override (`arcade`+`editorial` → `cyber`) | Result `cyber`+`bento`; `portfolio_layout` overwritten. Override lost. |
| E8 | Keyboard focus ring | **[Qwen correction]** Z.ai reported `outline: auto 1px rgb(16,16,16)` ("near-black on near-black"). On Chromium with the site's `color-scheme: dark/light`, the UA ring **is visible** in all themes (screenshots `focus-arcade.png`, `focus-handheld.png` show a clear ring on the focused nav link). The real defects: the ring is UA-default, not token-driven (differs in Firefox/Safari), and the terminal input uses `focus:outline-none` with **no replacement** — focus there is invisible. A6 still required. |
| E9 | Escape with theme/layout popover open | Popover stays open (all 3 themes). |
| E10 | Text elements < 12 px | **156** in every theme, at both 1440 px and 390 px. |
| E11 | axe-core violations | Arcade: 0. Cyber: **32** `color-contrast` nodes. Handheld: **21** `color-contrast` nodes. Arcade with terminal open: 0. (Z.ai measured handheld live and predicted cyber from token math; both confirmed live here.) |
| E12 | Header at 390 px | 102 px tall; `nav` `display:none`; **no menu button**; **two** visible command buttons: header CMD (69×32) and floating CMD (48×**40** — below the 44 px touch minimum). Screenshot: `mobile-arcade-top.png`. |
| E13 | Page height at 390 px | **14,867 px** (arcade), 14,791 px (cyber/handheld). **[Qwen correction: Z.ai reported ~13,672 px; same defect, larger magnitude.]** |
| E14 | Deep link `/#contact` on load | `scrollY` stays 0 after 6 s. |
| E15 | Nav click "LOG" → `#experience` | Header bottom 58 px; eyebrow top 40 px → hidden under sticky header. `scroll-margin-top: 0px`. |
| E16 | Contact, live backend, no webhook | Backend returns 202 `NOT_CONFIGURED` (pytest-verified); frontend treats any 2xx as success: green ok-styled message **and form cleared** (code path `ContactSection.tsx` `res.ok` branch). |
| E17 | Contact, static mode | Green ok-styled "Static $0 mode active — backend API is not connected here…" (verified live; fields kept because this path returns early). |
| E18 | Ctrl+K inside contact textarea | Terminal opens (verified all themes). |
| E19 | Images / demo links / résumé links on site | 0 / 0 / 0. `demoUrl` exists in the schema and data but is **never rendered** (Q5). |
| E20 | First-load third-party requests | Render-blocking `fonts.googleapis.com` stylesheet + `fonts.gstatic.com` font files. |
| E21 | Static-mode console | One failed `/api/v1/health` request per load (500 on `vite preview`, 404 on plain static hosts). |
| E22 | **[Qwen new]** Import with `coreStats[0].value = -50` (all keys/types valid) | Accepted and rendered; running `stats` throws uncaught `RangeError: Invalid count value: -5` (`'█'.repeat(Math.round(value/10))`). |
| E23 | **[Qwen new]** Modal scrim computed style | `oklab(0 0 0 / 0.75)` — pure black from `bg-black/75` in `CommandTerminal.tsx:145` and `ImportModal.tsx:30`. Banned Tailwind palette class; hex gate cannot see it. |
| E24 | **[Qwen new]** Z.ai's proposed B8 hex regex vs `#feed` | **Still matches** (`feed` is valid 4-digit hex). Self-test: 1 false positive on the known-good sample. B8 must be corrected as specified below. |
| E25 | **[Qwen new]** GateLMS public repo | `github.com/ankittomar9/GateLMS` is public: TypeScript 1.30 MB, Java 779 KB, Python 346 KB, **0 Kotlin**, root `pom.xml`, description "Learning Platform", pushed 2026-11-14. Portfolio claims "Kotlin 2.0 + Spring Boot 3.4" and "ACTIVE BUILD". See D9. |

---

## 4. Findings and required changes

Severity: **P0** = must fix before the site is shared with anyone. **P1** = required in the same round unless struck by the Operator. Each item lists evidence, required change, acceptance check. Items A1–A13 and B1–B12 originate from the V1.3 audit (re-verified); **[Qwen+]** marks extensions; Q1–Q10 in §4 C are new.

### A. Must fix (P0)

#### A1. Malformed import bricks the site, permanently — HIGH
- **Evidence:** E6, E22. `validateImportedPortfolio` (`frontend/src/lib/commandEngine.ts`) only checks 7 top-level keys + 3 social URLs. `loadInitialPortfolio` (`PortfolioContext.tsx`) re-loads whatever was saved and never clears invalid storage. No error boundary anywhere.
- **Change:**
  1. Replace `validateImportedPortfolio` with a full shape validator for every field the UI renders (hand-written or `zod`; no other new dependencies). Required shapes: `schemaVersion: string`; `meta` (strings: `playerName, handle, title, class, location, email, availability, tagline, summary, copyright`; numbers: `level, xp, xpMax`; `ticker?: string[]` per A12); `social` (3 safe URLs, `email` must be `mailto:` with a non-empty address); `heroCounters[] {id,label,value,hint: string}`; `coreStats[] {id,label: string; value: number}`; `bossProjects[] {id,code,title,subtitle,status,visibility,repoUrl,demoUrl,summary: string; level: number; pillars: string[]; metrics: {label,value: string}[]; stack: string[]}`; `sideQuests[] {id,code,title,badge,type,summary: string; repoUrl?: string; highlights,stack: string[]}`; `howIWork?[] {id,code,title,detail: string}`; `experience[] {id,company,role,period,client,xpGain: string; highlights: string[]}`; `education[] {degree,institution,period,score: string}`; `skills[] {category,label: string; items: {name: string; level: number}[]}`; `achievements[] {id,title,issuer,date,detail: string; tier: LEGENDARY|EPIC|RARE|SECRET}`; `changelog[] {version,date,note: string}`. Return a reason naming the failing path (e.g. `bossProjects[0].metrics must be an array`).
  2. **[Qwen+] Range and size constraints (E22):** `coreStats[].value` and `skills[].items[].level` must be integers 0–100; `meta.level, meta.xp, meta.xpMax` integers ≥ 0 with `xp ≤ xpMax`; `bossProjects[].level` integer ≥ 0. Reject out-of-range with a path-named reason. Cap sizes to protect `localStorage` and layout: ≤ 50 items per array, ≤ 2,000 chars per string field, ≤ 200,000 chars total serialized. Validate **every** URL field (`social.*`, `bossProjects[].repoUrl/demoUrl`, `sideQuests[].repoUrl`) with the http/https/mailto allowlist at import time (render-time guards already exist — keep them as defense in depth). Validate `meta.email` as an e-mail and require `social.email === 'mailto:' + meta.email` (or derive one from the other).
  3. `loadInitialPortfolio`: when saved data is invalid, **remove** `portfolio_overrides_v1` and `portfolio_override_count_v1` from storage before falling back to bundled data.
  4. Add a root `ErrorBoundary` (`frontend/src/components/ErrorBoundary.tsx`) rendering a themed recovery card: "Something went wrong" + a **RESET LOCAL DATA** button that clears the two override keys and reloads. Wrap `<App/>` in `main.tsx`.
  5. Import modal: keep the previous data in `portfolio_overrides_backup_v1` and offer **UNDO LAST IMPORT** for the session. Replace the paste-only "Upload" affordance with a real file picker (`accept="application/json,.json"`) plus paste.
- **Acceptance (honest-judge):** valid document passes; `bossProjects: "x"` rejected; `meta.xp: "high"` rejected; `skills[0].items: {}` rejected; `achievements[0].tier: "GOD"` rejected; **[Qwen+]** `coreStats[0].value: -50` rejected; `coreStats[0].value: 150` rejected; `meta.xp > meta.xpMax` rejected; `bossProjects[0].repoUrl: "javascript:alert(1)"` rejected; `meta.email: "not-an-email"` rejected. Integration test: a child component that throws renders the recovery card instead of a blank page. Manual: repeat E6 — validation error shown, site keeps rendering, still renders after reload.

#### A2. No favicon, robots, manifest, canonical, social preview or structured data — HIGH
- **Evidence:** E1–E3. `frontend/public/` does not exist; the root `public/` belongs to the removed CRA and is not copied by Vite.
- **Change:**
  1. Create `frontend/public/` with: `favicon.svg` (pixel-style "A" mark, arcade accent), `favicon.ico`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180 px), `og-image.png` (1200×630: name, role, GitHub handle, arcade palette), `site.webmanifest` (name, short_name, icons, `theme_color`, `background_color`, `display: standalone`), `robots.txt` (`User-agent: *` / `Allow: /`; add `Sitemap:` once the domain is final).
  2. In `frontend/index.html` add: `rel="icon"` (ico + svg), `rel="apple-touch-icon"`, `rel="manifest"`, `<link rel="canonical">`, `og:title`, `og:description`, `og:image`, `og:url`, `og:type=profile`, `twitter:card=summary_large_image`, `twitter:image`, JSON-LD `Person` (name, jobTitle, email, `sameAs` [GitHub, LinkedIn]), and a `<noscript>` block with name, role, e-mail and GitHub/LinkedIn links.
  3. Absolute URLs (`og:image`, canonical) come from a new `VITE_SITE_URL` build variable, documented in `.env.example` and `docs/DEPLOYMENT.md`.
- **Acceptance:** `ls frontend/dist` shows every file; `curl -I` each returns 200 with the right content type; no empty `og:` tag in built `index.html`; validate with LinkedIn Post Inspector and X/Twitter card validator (record results in the report).

#### A3. Title and description misposition the site — HIGH
- **Evidence:** E4, E5.
- **Change:** `<title>` → `Ankit Singh Tomar — Backend, AI Systems & Production Reliability Engineer`. Description → `Ankit Singh Tomar — Backend, AI Systems & Production Reliability Engineer. Flagship projects AI Interview OS and GateLMS, production experience at Cognizant / Macy's, skills, certifications and contact.` Keep "retro-styled" out of the first sentence. Apply the same wording to `README.md` line 1.
- **Acceptance:** built `index.html` contains the new title and description verbatim.

#### A4. Mobile: no navigation, very long page, duplicated command button — HIGH
- **Evidence:** E12, E13; `mobile-arcade-top.png`. `Header.tsx` renders `nav` as `hidden lg:flex`, no hamburger. Both CMD buttons visible at 390 px; the floating one is 48×40 (undersized) and covers body text.
- **Change:**
  1. Add a **MENU** button (≥ 44×44 px touch target) visible below `lg`. It opens a full-width sheet under the header listing the 7 sections (plain labels per A12) plus theme, layout, scanlines and sound controls. Closes on link tap, Escape, or outside click; focus returns to the MENU button.
  2. Hide the floating command button below `sm` (`hidden sm:inline-flex`); keep the header button. **[Qwen+]** Raise the floating button to ≥ 44×44 px where it is shown.
  3. Shorten the page: in `SkillsAndStats.tsx` render category cards as an accordion below `md` (one open at a time, first open by default; native `<details>/<summary>` or `button` + `aria-expanded`).
- **Acceptance:** at 390 px every section reachable in one tap from MENU; axe 0 violations with the sheet open; page height at 390 px ≤ 10,000 px; exactly one command button visible at 390 px; all touch targets ≥ 44 px.

#### A5. Sticky header covers section headings; deep links do nothing — MEDIUM
- **Evidence:** E14, E15.
- **Change:**
  1. `frontend/src/index.css`: `section[id] { scroll-margin-top: 5rem; }` and `@media (max-width: 1023px) { section[id] { scroll-margin-top: 7.5rem; } }`.
  2. `frontend/src/App.tsx`: after first paint, if `location.hash` matches a known section id, `scrollIntoView()`; also listen for `hashchange`.
- **Acceptance:** desktop and mobile: after a nav click the section eyebrow top is ≥ 8 px below the header bottom; loading `/#contact` scrolls contact into view within 1 s.

#### A6. Keyboard and screen-reader accessibility — MEDIUM
- **Evidence:** E8 (corrected), E9; `CommandTerminal.tsx` and `ImportModal.tsx` have no focus trap, no `aria-labelledby`, no focus restore, no scroll lock; terminal log has no live region; import error not announced; `SkillsAndStats.tsx` uses `role="tab"` without arrow keys or `tabpanel`; header popovers declare `aria-haspopup="menu"` but render `role="radiogroup"` **[Qwen+]**.
- **Change:**
  1. `index.css`: `:focus-visible { outline: 2px solid var(--ds-accent); outline-offset: 2px; }`. Inputs keep a visible border change **and** the ring — remove every bare `focus:outline-none` without a replacement (terminal input, contact inputs, import textarea).
  2. Header popovers: Escape closes; focus returns to trigger; arrow keys move between options (roving tabindex). **[Qwen+]** Fix the ARIA pairing: either `aria-haspopup="true"` with the radiogroup, or implement a true menu; do not declare `menu` over a `radiogroup`.
  3. Both dialogs: focus moves in on open, is trapped while open, returns to trigger on close; body scroll locked (`document.body.style.overflow='hidden'`); `aria-labelledby` pointing at the dialog heading.
  4. Terminal log container: `role="log" aria-live="polite"`. Import error box: `role="alert"`.
  5. Skills filter: drop tab roles; plain buttons with `aria-pressed`.
  6. "Skip to content" link as first focusable element; give `<main>` an `id`.
  7. **[Qwen+]** Ticker accessibility is handled in Q6 (pause control + duplicate copy).
- **Acceptance:** keyboard-only pass in all 3 themes with a screenshot showing the token focus ring on a header button; Escape closes every popover and dialog; axe 0 violations in all 3 themes (also with terminal and import dialog open).

#### A7. Contact form reports failure as success and loses the message — MEDIUM
- **Evidence:** E16, E17.
- **Change:**
  1. Use `/api/v1/health` → `webhookConfigured` to choose the mode before the visitor types. When the webhook is not configured (or static mode), render **e-mail mode**: the primary button opens the visitor's mail client with subject and message pre-filled; a short neutral note says e-mail is used directly. Do not offer a server submit that cannot deliver.
  2. Never clear the form unless status is `DELIVERED_WEBHOOK` or `SAVED_LOCAL`. Warning style (`--ds-accent-2`) for `NOT_CONFIGURED`, `WEBHOOK_FAILED`, `WEBHOOK_UNREACHABLE`.
  3. Backend (`backend/main.py`): honeypot field `website` (must be empty → else 400); rate limit 5 submissions/IP/minute (429); remove `clientIp` from the stored and forwarded record (same no-raw-IP rule as analytics). **[Qwen+]** Rate limiting must be honest about serverless: in-memory counters reset per instance/cold start — document this, and when Upstash is configured use it for the limiter (shared with Q2); the Cloudflare ruleset (A13) is the durable layer.
  4. **[Qwen+]** The mailto fallback must carry sender identity: body = message + `\n\n— <name> (<email>)` so the owner knows who wrote; include the visitor's name in the subject. Add `required`, `maxLength` (100 / 150 / 2000, matching the backend) and `autocomplete` (`name`, `email`) to the inputs.
- **Acceptance:** frontend test: `NOT_CONFIGURED` keeps field values and renders warning style. Backend tests: honeypot → 400; 6th request in a minute → 429; forwarded record has no IP field. Manual: backend live without webhook → mail client opens with the message body **and sender identity**; form not cleared.

#### A8. Manual layout override is lost when switching theme — MEDIUM
- **Evidence:** E7. `setDesign` always applies the paired layout; `AUDIT-PROTOCOL` Pillar 2 requires preserving the override. Note: the existing test "allows manual layout override … independently" passes because it never switches theme after overriding — add the missing case.
- **Change:** store a `portfolio_layout_override` flag. `setLayout` sets it; `setDesign` applies the paired layout only when the flag is absent. Layout popover gets **USE PAIRED LAYOUT** (clears the flag). Update the inline boot script in `index.html` to respect the flag.
- **Acceptance:** tests: no override → theme switch applies paired layout; with override → theme switch keeps it; USE PAIRED restores pairing; boot script honours the flag on reload.

#### A9. Text too small — MEDIUM
- **Evidence:** E10 (156 elements < 12 px; metric labels at 9 px).
- **Change:** replace every `text-[9px]`, `text-[10px]`, `text-[11px]` in `frontend/src/components/**` with `text-xs` (12 px). Press Start 2P never below 12 px. Where 12 px breaks a layout (badge rows in `BossProjects.tsx`), wrap the row instead of shrinking text.
- **Acceptance:** size probe (Appendix A) reports 0 elements < 12 px in each theme at 1440 px and 390 px.

#### A10. Contrast failures in two themes — MEDIUM
- **Evidence:** E11; token math independently recomputed by Qwen (Appendix B) — matches Z.ai exactly.
- **Change (values verified against WCAG relative luminance):**
  - `[data-design='cyber'] --ds-accent-2: #a855f7` → `#b873f9` (5.53 surface / 4.98 chip / 5.95 bg-alt).
  - `[data-design='handheld'] --ds-accent-2: #b9382c` → `#a52f22` (5.99 surface / 4.85 chip / 5.19 bg-alt).
  - Update the matching swatch in `DESIGN_META` so previews stay truthful.
- **Acceptance:** axe `color-contrast` = 0 in all 3 themes; recompute the full Appendix B table with final values and attach it to the report.

#### A11. Ctrl+K hijacks typing — LOW
- **Evidence:** E18.
- **Change:** in `CommandTerminal.tsx` ignore Ctrl/Cmd+K when the event target is an `input`, `textarea` or `contenteditable` that is not the terminal's own input. While the terminal is open, the shortcut always closes it.
- **Acceptance:** test: dispatching Ctrl+K from a textarea does not open the terminal.

#### A12. Operator-only jargon is shown to visitors — MEDIUM (content)
- **Evidence:** screenshots + the complete `git grep` inventory in **Appendix D**. Includes items the V1.3 table missed: the footer copyright ("PRESS [CTRL+K] TO COMMAND"), `howIWork[0]` title "Zero Fake Greens (Honest-Judge)", GateLMS pillars "Honest-Judge GATE Scoring Engine" / "Zero False-Green Reliability", achievements `harness-architect` and `multi-agent-gov` copy, and the changelog's "Antigravity career blueprint" / "BGV-safe" wording. **[Qwen+]** Z.ai's acceptance grep is case-sensitive and misses capitalized variants — use the case-insensitive gate below.
- **Change:** keep retro section headings (Boss Projects, Side-Quests, Trophy Cabinet) but make everything else plain professional English. Apply **every** replacement in Appendix D verbatim (Operator may strike rows via D6). Highlights: remove the `STATIC $0`/`API LIVE` badge from visitor UI (keep in `status`); nav labels → `PROJECTS · LABS · SKILLS · CERTS · EXPERIENCE · DEVOPS · CONTACT`; hero ticker rendered from new `meta.ticker: string[]` (drop "116 FILES / 2,605 ASSERTIONS" and G1–G10); `EDIT VIA TERMINAL` owner-only (hide unless `portfolio_overrides_v1` exists or `?edit` in URL); achievements subtitle → "N CERTIFICATIONS & AWARDS"; remove "UPDATE LINKS IN 1 COMMAND" card and the form-mode chips; move "PATCH NOTES / DEV LOG" into DevOps as "Site changelog" with visitor-language entries.
- **Acceptance:** case-insensitive gate `git grep -inE 'G1–G10|G1-G10|\$0|honest.judge|fake.green|false.green|collab/|STATIC \$|antigravity|BGV' -- frontend/src data/portfolio.json` returns matches **only** in `DevOpsSection.tsx` (plain-language cost/pipeline facts, if the Operator keeps the section), in tests, and in non-rendered ids that Appendix D renames. Paste the grep output into the report.

#### A13. Deployment correctness and repository hygiene — HIGH
- **Evidence and changes:**
  1. **Vercel Python dependencies:** the only requirements file is `backend/requirements.txt`; Vercel installs function deps from a `requirements.txt` at repo root or next to the function. Add `api/requirements.txt` with the same four requirements **[Qwen correction: they are `>=` ranges, not pins — see Q10]** and a sync comment. **Prove it:** deploy a preview and show `GET /api/v1/health` → 200 `{"mode":"FASTAPI_LIVE"…}` on the preview URL; record URL + response in the report.
  2. `vercel.json` `buildCommand`: `npm ci`, not `npm install` (matches Terraform and CI).
  3. `render.yaml`: `ALLOWED_ORIGINS` hard-coded to `http://localhost:5173` would reject the production site. Set `sync: false` and document the production origin in `docs/DEPLOYMENT.md`.
  4. Remove the legacy CRA from the repo root: **23 tracked files** — `src/**` (12), `public/**` (5), `README.old.md`, root `package.json`, `package-lock.json`, `tailwind.config.js`, `tsconfig.json`, plus the matching `src/…` lines in `.gitignore`. History keeps everything. Verify `npm ci && npm run build` still works from `frontend/` only.
  5. CI (`.github/workflows/ci-cd.yml`): pin the Vercel CLI version (no `vercel@latest`); secret scan over **all tracked files** with extended patterns (Slack/Discord webhooks, `AKIA…`, `AIza…`, private-key headers); add ESLint + Prettier as failing steps; trigger on `docs/**` and `**-fixup-**` branches too. **[Qwen+]** Mirror every gate change into `Jenkinsfile` (it currently duplicates the old hex regex).
  6. `README.md`: **Live site** link at the top once deployed; one plain-English introduction paragraph before the governance details.
  7. **[Qwen+]** Add security headers in `vercel.json` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`); document the Render equivalent.
  8. **[Qwen+]** The Terraform Cloudflare ruleset limits only `/api/v1/contact` and `/api/v1/admin` — extend the expression to `/api/v1/hit` (Q2), and verify the free plan accepts `period = 60` / `mitigation_timeout = 60` (free-tier rate-limit rules are constrained; if unsupported, use the free-tier-legal period and record it). Do not claim $0 protection that cannot be applied.
- **Acceptance:** preview deployment evidence in the report; `git ls-files | grep -E '^(src/|public/|README\.old|package(-lock)?\.json|tailwind\.config\.js|tsconfig\.json)$'` returns nothing; CI green on the feature branch with the new steps; headers present on the preview (`curl -I`).

### B. Should fix (P1, from V1.3 — re-verified)

| ID | Finding | Required change | Acceptance |
|---|---|---|---|
| B1 | Scanlines ON by default in every theme incl. light handheld; reduced motion only dims them. | Default ON for arcade, OFF for cyber/handheld; OFF whenever `prefers-reduced-motion: reduce` (unless user opts in). | Fresh profile per theme shows expected default; reduced-motion emulation shows `data-scanlines="off"`. |
| B2 | Production build always probes `/api/v1/health` → failed request on every static load (E21). **[Qwen+]** The hit beacon is gated on `VITE_ENABLE_API` while the probe also fires in PROD — on Vercel without the flag, contact works but analytics silently never fires. | Probe only when `VITE_ENABLE_API === 'true'`; otherwise stay `LOCAL_STATIC` silently. Use the **same single flag** for the hit beacon so mode and analytics never disagree. | Static build: 0 failed requests in console; documented flag behaviour. |
| B3 | `BossProjects.tsx` cards are clickable `<article onClick>` with no keyboard access; "CLICK TO FOCUS / ACTIVE DOSSIER" only changes a border. | Remove click/selection behaviour and hint text; keep both cards fully expanded. | No `onClick` on non-interactive elements; `cursor-pointer` removed from cards. |
| B4 | Terminal `help` uses `padEnd(46)`; long commands overflow/misalign. | Render `COMMAND_LIST` as a two-column grid (command \| description). | Screenshot of `help` with aligned columns. |
| B5 | `mailto:` uses unvalidated `meta.email`; `social.email` duplicates it. **[Qwen+]** Backend `/api/v1/portfolio/command` also accepts any string for `meta.email` (only `URL_FIELDS` are validated) — `set meta.email "javascript:alert(1)"` persists server-side. | Validate `meta.email` as e-mail in the frontend validator **and** the backend command endpoint; keep one canonical address and derive `social.email` from it. | Tests: frontend `set meta.email "javascript:alert(1)"` rejected; backend same → 400. |
| B6 | `schemaVersion` is `1.1.0` while changelog says v1.2. | Bump to **`1.4.0`** with the V1.4 changelog entry (this round); test that `schemaVersion` starts with the released minor. | Test passes. |
| B7 | Backend tests skip webhook path, CORS, `/go/email`, `/go/ai-interview-os`, `READ_ONLY_FS`. **[Qwen+]** Also missing: Q2 hit rate-limit, Q3 salt behaviour. | Add honest-judge tests: allowed origin gets `access-control-allow-origin`, disallowed does not; `DELIVERED_WEBHOOK` (mock `httpx`), `WEBHOOK_FAILED` (500 upstream), `WEBHOOK_UNREACHABLE`; both extra `/go` targets; read-only FS → `READ_ONLY_FS`; hit rate-limit 429; salt fallback not a constant. | G3 table shows the new cases; 0 failures. |
| B8 | Hex gate regex false-positives on anchors. **[Qwen correction]** Z.ai's proposed PCRE **still matches `#feed`** (E24 — `feed` is 4-digit hex). | Gate = `grep -P` with `#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])\|#[0-9a-fA-F]{8}(?![0-9a-zA-Z_-])` on `.ts/.tsx` (all current tokens are 6-digit; adopt "colors in source use 6-digit hex" as the convention, stated in `SPEC.md` §4). Add a CI self-test: known-good sample `#feed #badges #contact` → 0 matches; known-bad `#abcdef #ffffff80` → 2 matches. Update `SPEC.md`, CI **and `Jenkinsfile`** together. | Gate passes on current source; self-test green; planted `#abcdef` fails CI. |
| B9 | No lint/format config for `frontend/`. | Add ESLint (TypeScript + React hooks + jsx-a11y) and Prettier; fix all findings; add to CI (A13.5). | `npm run lint` and `npm run format:check` exit 0 in CI. |
| B10 | No automated a11y/perf gate. | CI job: axe-core against `vite preview` for all 3 themes (fail on any violation) + Lighthouse CI mobile budgets: Performance ≥ 90, Accessibility ≥ 95, Best practices ≥ 90, SEO ≥ 90. | Job green; Lighthouse summary JSON attached to the report. |
| B11 | Ctrl+K hint ignores macOS; hero card gap; "Email" button wraps alone. | Hint "Ctrl/⌘ + K"; tidy hero button row to two clean lines at 1440 px, neat stack at 390 px. | Screenshots at 1440 and 390. |
| B12 | Render-blocking third-party font stylesheet (E20). | Non-blocking load (`media="print" onload="this.media='all'"` + `<noscript>` fallback) or self-host the three families. | Page renders with `fonts.googleapis.com` blocked; Lighthouse render-blocking warning gone or explained. |

### C. New findings missed by Gemini and Z.ai (Qwen)

#### Q1. Token-only rule violated by modal scrims; gate blind spot — P1
- **Evidence:** E23. `bg-black/75` in `CommandTerminal.tsx:145` and `ImportModal.tsx:30`. `AGENTS.md` §2 bans default Tailwind palette classes in components; the hex gate only sees hex literals, so this passed every gate.
- **Change:** add a `--ds-scrim` token per theme (e.g. arcade `rgba(4,6,10,0.78)`, cyber `rgba(4,7,18,0.78)`, handheld `rgba(27,42,25,0.55)`), expose it via `@theme inline` as `--color-ds-scrim`, and use `bg-ds-scrim` in both dialogs. Extend the CI gate (and Jenkinsfile) with a palette-utility scan: `grep -rnE '(bg|text|border|ring|from|to|via|divide|fill|stroke)-(black|white|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(-[0-9]+)?(/[0-9]+)?\b' frontend/src --include='*.tsx' --exclude-dir='__tests__'` → 0 matches.
- **Acceptance:** both scrims compute from the token; palette gate 0 matches; gate fails on a planted `bg-black/75`; theme switch changes the scrim colour.

#### Q2. `/api/v1/hit` is unauthenticated, unlimited, and pollutes persistent metrics — P1
- **Evidence:** `backend/main.py` `record_hit` has no rate limit; `path` (≤120 arbitrary chars) and referrer host become Upstash keys (`portfolio:path:{path}`, `portfolio:ref:{host}`) with **unbounded cardinality and no TTL** — a script can drain the free Upstash quota and poison the owner's metrics. The Cloudflare ruleset does not cover `/api/v1/hit` (A13.8).
- **Change:** share the per-IP limiter with contact (e.g. 30 hits/IP/minute → 429); normalize `path` to the known section set (`/`, `/#boss`, `/#quests`, … — map anything else to `/other`); cap referrer-host length; add a daily TTL to Upstash counter keys (e.g. `EXPIRE` 90 days) when Upstash is configured; keep the in-memory deque cap. Document the serverless caveat honestly (A7.3).
- **Acceptance (honest-judge):** 31st hit in a minute → 429; unknown path stored as `/other`; tests prove no unbounded key growth (assert normalized key set); existing metrics tests still pass.

#### Q3. Predictable analytics salt defeats the privacy claim — P1
- **Evidence:** `_hash_daily_visitor` falls back to `METRICS_SALT` → `PORTFOLIO_ADMIN_TOKEN` → the **public constant** `"local-ephemeral-salt"`. With no env vars set (the default static/free deployment), daily visitor hashes are brute-forceable over the IPv4 space, contradicting "raw IPs are never stored" in spirit.
- **Change:** when neither env var is set, generate a random per-process salt (`secrets.token_hex(16)` at app creation) so hashes are unlinkable across restarts; document that stable unique-visitor counts require `METRICS_SALT`. Never use a hard-coded constant.
- **Acceptance:** test: with both env vars unset, two `create_app()` instances produce different hashes for the same IP/UA/date; with `METRICS_SALT` set, hashes are stable.

#### Q4. Impure state updater + per-render storage parsing — P1
- **Evidence:** `PortfolioContext.tsx` `updatePortfolio` calls `setOverrideCount` and `persist` **inside** the `setData` updater. `main.tsx` enables `StrictMode`, so in dev the updater runs twice → override count double-increments and storage double-writes. Also `const initial = loadInitialPortfolio()` runs in the render body on **every** provider re-render (full `JSON.parse` of the portfolio on each toast/dialog toggle).
- **Change:** make the updater pure — compute `next` from `prev` inside, but move counting/persistence into an effect keyed on `data`, or restructure so side effects happen once per committed change. Use a lazy `useState(() => loadInitialPortfolio())` initializer.
- **Acceptance:** test under `StrictMode`: one `set` command increments `overrideCount` by exactly 1 and writes storage once; provider re-renders do not re-parse storage (spy on `localStorage.getItem`).

#### Q5. Project proof: `demoUrl` never rendered; GateLMS public repo unlinked and partially contradictory — P1 (content + UI)
- **Evidence:** E19, E25. `bossProjects[].demoUrl` exists in schema/data but no component renders it. GateLMS `repoUrl` is `""` although `github.com/ankittomar9/GateLMS` is **public**; 2 of 3 side-quests (Patient, E-Commerce) also have empty `repoUrl`. The public GateLMS snapshot is Java/`pom.xml`-based with **zero Kotlin**, pushed 2026-11-14, while the site claims "Kotlin 2.0 + Spring Boot 3.4" and "ACTIVE BUILD".
- **Change:** (1) Render `demoUrl` as a "LIVE DEMO" button whenever present and safe-validated (both boss cards and side-quest cards already guard `repoUrl` — reuse the pattern). (2) **Operator decisions D2/D9** resolve the GateLMS link and the stack wording; do not change facts unilaterally. (3) If the Operator confirms the public snapshot is the showcase, set `bossProjects[1].repoUrl` accordingly; otherwise keep "private, shown on request" and say so plainly.
- **Acceptance:** demo button renders for a test fixture with a valid `demoUrl` and is absent for `""`/unsafe values (honest-judge); D2/D9 answers recorded in the report; no unverified claim added.

#### Q6. Auto-moving ticker has no pause control; duplicate copy read twice — P1
- **Evidence:** `HeroSection.tsx` marquee animates infinitely (26 s loop) with no pause/stop/hide mechanism — WCAG 2.2.2 (axe does not auto-detect this). The ticker content is duplicated (`[0,1].map`) for the seamless loop, so screen readers hear everything twice.
- **Change:** pause the animation on hover and on focus-within; add a small pause/play toggle button (token-styled, `aria-pressed`) next to the ticker; mark the duplicate copy `aria-hidden="true"`; keep the reduced-motion stop.
- **Acceptance:** keyboard focus on the toggle pauses the marquee; probe shows `animation-play-state: paused` on hover/focus; AT tree contains the ticker text once.

#### Q7. `export` revokes the object URL synchronously — P2
- **Evidence:** `PortfolioContext.tsx` `exportJson` calls `URL.revokeObjectURL(url)` immediately after `a.click()`; Firefox can cancel the download.
- **Change:** revoke inside `setTimeout(..., 1000)` (or on the next tick after the click).
- **Acceptance:** manual download works in Chromium and Firefox (record both).

#### Q8. React list keys derive from user data — P2
- **Evidence:** `key={metric.label}`, `key={pillar}`, `key={tech}`, `key={line}` (experience highlights), `key={edu.degree}`. Imported/added content can duplicate these → console warnings and reconciliation glitches.
- **Change:** use index-composite keys (`key={`${project.id}-${i}`}` etc.) for data-driven lists.
- **Acceptance:** test importing a document with two identical metric labels renders without key warnings.

#### Q9. Public API docs expose the admin surface — P2
- **Evidence:** `create_app()` sets `docs_url="/api/docs"`, `openapi_url="/api/openapi.json"` unconditionally — the token-gated endpoints are documented to anyone.
- **Change:** enable docs only when `PORTFOLIO_ENV != 'production'` (or an explicit `ENABLE_API_DOCS=true`); document the flag.
- **Acceptance:** test: production mode → `/api/docs` 404; dev mode → 200.

#### Q10. Python dependencies are unpinned; two requirements files can drift — P2
- **Evidence:** `backend/requirements.txt` uses `>=` ranges (Z.ai called them "pins"). Once `api/requirements.txt` exists (A13.1), nothing keeps them in sync.
- **Change:** pin exact versions in both files (record the resolved versions in the report); add a CI step that fails if `api/requirements.txt` and `backend/requirements.txt` differ (comment lines excluded).
- **Acceptance:** CI sync check green; planted drift fails CI.

---

## 5. Ideas: how good this can get (P2, optional, needs Operator approval)

Ordered by impact for a recruiter audience. Items 1–8 are from the V1.3 audit (endorsed); 9–12 are Qwen additions.

1. **Recruiter view toggle.** A "CLASSIC VIEW" switch: same content, plain labels (Projects, Experience, Skills, Certifications), scanlines/sound off, terminal hidden. Retro stays the default. Move labels into a dictionary keyed by view mode.
2. **Project proof.** Per boss project: one architecture diagram (SVG), 2–3 screenshots, a 30-second clip or live demo, "problem → approach → result" in three lines, link to the design doc. The site has zero images today — this is the single biggest credibility upgrade.
3. **Résumé access.** A `/#resume` view rendering `portfolio.json` as a clean one-page printable résumé with a print stylesheet — no PDF with private data committed (keeps G5).
4. **Plain-language impact line per job.** One sentence a non-engineer understands under each experience card (e.g. "Kept a payments system handling millions of transactions a day running, with two escalations in three years").
5. **Skills as levels, not percentages.** Replace "92%" bars with honest tiers (Expert / Advanced / Working) plus years where available. Percentage bars read as invented precision.
6. **Incident story timeline.** One real production incident from the Cognizant years (detection → triage → fix → follow-up) as an interactive retro "quest log" strip. Demonstrates SRE thinking better than a badge.
7. **Fast, self-contained assets.** Self-hosted fonts, theme-generated OG image; a service worker only if a PWA is actually wanted.
8. **Bilingual content (English + Hindi)** if the target market includes recruiters who prefer Hindi summaries.
9. **[Qwen] Reuse the media already in the repo.** `docs/media/` already holds 10 assets (theme screenshots, section gallery, demo GIF/MP4) that the site never uses. A small "Site gallery" strip in DevOps or a demo modal costs zero new assets and immediately fixes the "zero images" impression.
10. **[Qwen] Build-time GitHub proof strip.** A build script fetches public stars/forks/last-commit for `ai-interview-os` and `GateLMS` and bakes them into the JSON at build time (no runtime API calls, no tokens, $0). Honest, fresh proof next to each boss card; falls back to the last baked values offline.
11. **[Qwen] "Now" strip.** A one-line, owner-editable "currently building / learning / open to" banner fed by `meta.availability` + a new `meta.now` field — recruiters see momentum, not a static snapshot.
12. **[Qwen] Command palette fuzzy search.** Owner UX: fuzzy-match commands and sections in the terminal (already have the engine); makes the console feel like a real tool, not a toy.

---

## 6. Operator decisions needed (answer in `collab/operator/`)

Gemini must not decide these.

| # | Decision | Why it matters |
|---|---|---|
| D1 | Does Ankit own `ankit.dev`? If not, which handle should brand the site (e.g. `ANKITTOMAR9`)? | Site/README/terminal are branded `ANKIT.DEV` while living on another URL; the domain serves a Cloudflare challenge page, ownership unverified. |
| D2 | **[Updated by Qwen]** GateLMS **has a public repo** (`github.com/ankittomar9/GateLMS`, E25). Link it as the flagship proof, or keep "private, shown on request"? | The V1.3 audit treated this as unverifiable; it is verifiable and public — but see D9 before linking. |
| D3 | Offer a résumé download (idea 5.3)? | Most recruiters expect one. |
| D4 | Keep skill percentages or switch to levels (idea 5.5)? | Credibility. |
| D5 | "GATE 2028 CSE Study Engine" signals a return to study. Keep, reword ("exam-prep platform"), or remove? | Positioning choice. |
| D6 | Approve or veto individual copy replacements in Appendix D. | They change the public voice of the site. |
| D7 | Approve any P2 ideas (§5) for this round or a later one. | Scope control. |
| D8 | **[Qwen]** Approve the Q1–Q10 items (P1 ones are required by default; strike any here). | Scope control for the new findings. |
| D9 | **[Qwen]** The public GateLMS snapshot is Java/`pom.xml` with **no Kotlin**, pushed 2026-11-14, while the site claims "Kotlin 2.0 + Spring Boot 3.4" / "ACTIVE BUILD". Push the current Kotlin build, reword the claim to match the public snapshot, or keep the repo private? | A flagship claim that contradicts its own public evidence is worse than no link. Do not change facts without this answer. |

---

## 7. Work packages and execution order

| WP | Scope | Items | Suggested commit messages |
|---|---|---|---|
| WP1 | Safety net | A1 (validator + ranges, storage cleanup, ErrorBoundary, import modal) | `fix(import): validate full portfolio schema with ranges; add error boundary` |
| WP2 | Head, assets, SEO | A2, A3, B12 | `feat(seo): favicon, manifest, robots, social preview, structured data` |
| WP3 | Mobile and navigation | A4, A5 | `feat(mobile): navigation sheet, shorter page, anchor offsets` |
| WP4 | Accessibility | A6, A9, A10, A11, Q6 | `fix(a11y): focus rings, dialog focus management, text sizes, contrast, ticker pause` |
| WP5 | Behaviour & robustness | A7, A8, B1–B6, Q4, Q7, Q8 | `fix(ux): honest contact flow, layout override, theme defaults, pure state updates` |
| WP6 | Copy (after D6) | A12 / Appendix D | `content: plain-language visitor copy` |
| WP7 | Backend hardening | A7.3, Q2, Q3, Q9, B7 | `fix(api): rate limits, salt privacy, hit normalization, honest-judge tests` |
| WP8 | Repo and pipeline | A13, Q1, Q5 (UI part), Q10, B8, B9, B10 | `chore(repo): remove legacy CRA, token scrim, harden CI, lint/a11y/perf gates` |
| WP9 | Verification and report | §8 | `docs(collab): V1.4 execution report` |

WP1–WP5, WP7, WP8 do not depend on Operator answers and can start immediately. WP6 waits for D6. Q5 content / D2 / D9 wait for the Operator.

---

## 8. Acceptance gates for the V1.4 report (`collab/gemini/PORTFOLIO-V1-4-REPORT.md`)

The report must contain every row with the measured value. Any missing row keeps the verdict at `CHANGES_REQUESTED`.

| Gate | Required result |
|---|---|
| Build | `cd frontend && npm ci && npm run build` exit 0 |
| Frontend tests (G3) | files / test-cases / assertions / failures + new honest-judge cases from A1 (incl. ranges), A7, A8, A11, Q4, Q6, Q8 |
| Backend tests (G3) | files / test-cases / assertions / failures incl. B7 cases, Q2 rate-limit, Q3 salt, Q9 docs gating |
| Hex gate | 0 matches with the corrected B8 PCRE regex + self-test output (good sample 0, bad sample 2) |
| Palette gate (Q1) | 0 matches; fails on planted `bg-black/75` |
| Secret scan | 0 matches over all tracked files with extended patterns |
| Lint | `npm run lint` and `npm run format:check` exit 0 |
| axe-core | 0 violations in arcade/cyber/handheld at 1440 px and 390 px, also with terminal and import dialog open |
| Lighthouse (mobile) | Performance ≥ 90, Accessibility ≥ 95, Best practices ≥ 90, SEO ≥ 90 |
| Text size probe | 0 elements < 12 px per theme at 1440 px and 390 px |
| Contrast table | Appendix B recomputed with final tokens; every pair ≥ 4.5 |
| Deep link | `/#contact` scrolls on load (screenshot) |
| Anchor offset | eyebrow ≥ 8 px below header after nav click, desktop + mobile (screenshot) |
| Crash test | E6 payload: validation error shown, site renders after reload (screenshot) |
| Range test (E22) | `coreStats[0].value: -50` rejected at import; `stats` never throws |
| Contact flow | backend live without webhook → mail client opens with body + sender identity; form not cleared (screenshot) |
| Layout override | theme switch keeps a manual layout (test output) |
| Ticker (Q6) | pause on hover/focus + toggle; duplicate copy `aria-hidden` (probe output) |
| Static assets | `dist/` listing with favicon, icons, manifest, robots, OG image |
| Deployment | preview URL with `/api/v1/health` → 200 `FASTAPI_LIVE`; security headers present |
| Requirements sync (Q10) | CI check green; pinned versions recorded |
| Repo hygiene | no legacy root files (23 removed); CI green on the branch; Jenkinsfile gates in sync |
| Screenshots | all 3 themes at 1440 px and 390 px + MENU sheet, terminal, import dialog, token focus ring visible |
| Open decisions | D1–D9 answers used, or explicitly marked pending |

---

## 9. Out of scope and guardrails

- No public visitor counter, ads, cookie banners or third-party trackers (keep the privacy stance).
- Never commit `.env`, tokens, webhook URLs, admin tokens, phone numbers, résumé PDFs or personal documents (G5). Run the secret scan before every push.
- Do not change experience facts, metrics, dates, employer names or skill levels (D9 is an Operator decision, not a Gemini edit).
- No UI component library; the token-driven design system stays.
- Zero running cost stays the default; any paid service must be called out in the report.
- Write isolation (G8): Gemini writes only `collab/gemini/`; this file and its evidence under `collab/qwen/` are read-only for Gemini.

---

## Appendix A — Reviewer probes (reusable)

Run against `cd frontend && npm run build && npx vite preview --port 4173`:

```js
// Text under 12 px (devtools console)
[...document.querySelectorAll('body *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize)).filter(s => s < 12).length
// Anchor offset after clicking a nav link
(() => { const h = document.querySelector('header').getBoundingClientRect().bottom; const t = document.querySelector('#experience p').getBoundingClientRect().top; return { headerBottom: h, eyebrowTop: t, ok: t >= h + 8 }; })()
// Static assets
for (const p of ['/favicon.ico','/robots.txt','/site.webmanifest','/og-image.png']) fetch(p).then(r => console.log(p, r.status, r.headers.get('content-type')));
```

```bash
# Corrected hex gate (PCRE) + self-test
grep -rnP '#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])|#[0-9a-fA-F]{8}(?![0-9a-zA-Z_-])' frontend/src --include='*.ts' --include='*.tsx' --exclude='DesignContext.tsx' --exclude-dir='__tests__'
printf '#feed #badges #contact\n' | grep -cP '#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])|#[0-9a-fA-F]{8}(?![0-9a-zA-Z_-])'   # want 0
printf '#abcdef #ffffff80\n'   | grep -oP '#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])|#[0-9a-fA-F]{8}(?![0-9a-zA-Z_-])' | wc -l  # want 2
# Palette gate (Q1)
grep -rnE '(bg|text|border|ring|from|to|via|divide|fill|stroke)-(black|white|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(-[0-9]+)?(/[0-9]+)?\b' frontend/src --include='*.tsx' --exclude-dir='__tests__'
```

Crash-test payload (must be rejected after A1):

```json
{"schemaVersion":"x","meta":"not-an-object","social":{"github":"https://github.com/x","linkedin":"https://linkedin.com/in/x","email":"mailto:x@y.zz"},"bossProjects":"oops","sideQuests":[],"skills":[],"achievements":[],"experience":[]}
```

Range-test payload (must be rejected after A1 [Qwen+]): take the canonical `data/portfolio.json` and set `coreStats[0].value = -50`. Before the fix it imports cleanly and `stats` throws `RangeError: Invalid count value: -5`.

## Appendix B — Token contrast table (recomputed by Qwen on `55ba268`; WCAG ratio, normal text needs ≥ 4.5)

| Pair | Arcade | Cyber | Handheld |
|---|---|---|---|
| text / surface | 16.66 | 15.43 | 13.04 |
| text / bg-alt | 17.35 | 16.60 | 11.30 |
| muted / surface | 7.22 | 7.29 | 6.62 |
| muted / chip | 6.51 | 6.56 | 5.36 |
| accent / surface | 13.55 | 11.01 | 7.99 |
| accent-2 / surface | 10.59 | **4.28** | 4.95 |
| accent-2 / chip | 9.56 | **3.85** | **4.01** |
| accent-2 / bg-alt | 11.04 | 4.61 | **4.29** |
| accent-3 / surface | 5.31 | 5.05 | 6.18 |
| accent-3 / chip | 4.79 | 4.55 | 4.99 |
| danger / chip | 5.16 | 4.80 | 5.00 |
| danger / bg-alt | 5.96 | 5.74 | 5.36 |
| ok / chip | 12.23 | 8.44 | 5.77 |
| ok / bg-alt | 14.12 | 10.09 | 6.19 |
| accent-ink / accent | 14.76 | 12.19 | 8.29 |

Proposed values (verified): Cyber `--ds-accent-2: #b873f9` → 5.53 / 4.98 / 5.95 (surface / chip / bg-alt). Handheld `--ds-accent-2: #a52f22` → 5.99 / 4.85 / 5.19. Gemini must recompute the full table with the final values and attach it.

## Appendix C — Method, and corrections to the V1.3 audit

- Static review of all 93 tracked files; build, tests and gates re-run on `55ba268` (Node 20.20.2, Python 3.13.13).
- Production build served with `vite preview`; probed with Playwright (Python) headless Chromium at 1440×900 and 390×844; axe-core 4.10.2 injected locally. Contrast ratios computed independently from `index.css` tokens (WCAG relative luminance).
- Live backend behaviour verified through the pytest suite (TestClient) and code-path analysis of `ContactSection.tsx`; a full Vercel/Render deployment was **not** performed (no cloud credentials in this review environment). `terraform validate` runs in CI (binary not available locally); this review changes docs only.
- Not verified: Safari/Firefox rendering, real-device touch, GitHub Actions run status, LinkedIn URL liveness (auth wall).
- **Corrections to Z.ai's V1.3 evidence:** E8 focus ring is visible in Chromium (UA default, `color-scheme`-aware) — the defect is the missing token ring and the stripped terminal-input outline, not an invisible ring everywhere (A6 wording updated). E11 cyber failures confirmed live (32 nodes). E13 page height is ~14.8k px, not ~13.7k. B8's proposed regex still false-positives on `#feed` — replaced with the 6/8-digit PCRE gate. A13.1's "four pins" are actually `>=` ranges (Q10). Legacy root file count is 23, not 20. D2's "unverifiable GateLMS" is in fact public — with a stack discrepancy (D9).
- Evidence screenshots: `collab/qwen/evidence/portfolio-v1-4/` (`crash-after-reload.png`, `mobile-arcade-top.png`, `focus-arcade.png`, `focus-handheld.png`, `terminal-arcade.png`).

## Appendix D — Complete visitor-copy replacement table (A12)

Apply verbatim unless the Operator strikes a row (D6). Terminal `help`/usage strings are owner-tool text and stay. Facts (numbers, dates, employers, providers) are preserved in every rewrite.

### D.1 `data/portfolio.json`

| Path | Current | Replace with |
|---|---|---|
| `meta.copyright` | `© 2026 ANKIT SINGH TOMAR · PRESS [CTRL+K] TO COMMAND` | `© 2026 Ankit Singh Tomar · Backend, AI Systems & Production Reliability` |
| `meta.ticker` (new field) | — (ticker hard-coded in `HeroSection.tsx`) | `["AI INTERVIEW OS — DISTRIBUTED TECHNICAL EVALUATION PLATFORM", "GATELMS — GATE CSE STUDY ENGINE WITH AI STUDIO", "3 LIVE THEMES: CRT ARCADE · 16-BIT MIDNIGHT · RETRO HANDHELD", "2M–4M DAILY FINANCIAL TRANSACTIONS SUPPORTED", "TYPE \"help\" IN THE COMMAND SHELL [CTRL/⌘+K]"]` |
| `bossProjects[0].pillars[2]` | `Zero False-Green Reliability: 3-provider LLM failover chain (Gemini -> Groq -> OpenAI / local Ollama) with explicit fallback states, multi-phase JSON repair, and honest ENGINE_UNAVAILABLE / NO_TESTS banners.` | `Verified Reliability: 3-provider LLM failover chain (Gemini → Groq → OpenAI / local Ollama) with explicit fallback states, multi-phase JSON repair, and clear unavailable-status reporting.` |
| `bossProjects[0].pillars[3]` | `7 Tracks & Multi-Agent Governance: DSA, LLD, HLD (React Flow), SQL (isolated Postgres), Behavioral Voice Duplex (Whisper.cpp), Agentic/MCP, and Troubleshooting — built under G1–G10 collab/ protocol.` | `7 Tracks & Structured Delivery: DSA, LLD, HLD (React Flow), SQL (isolated Postgres), Behavioral Voice Duplex (Whisper.cpp), Agentic/MCP, and Troubleshooting — built with isolated feature branches, documented multi-agent review, and CI test gates.` |
| `bossProjects[1].pillars[0]` | `Honest-Judge GATE Scoring Engine: Exact MCQ negative marking (-1/3, -2/3), MSQ all-or-nothing, and NAT tolerance verification with dual known-good / deliberate-fail tests.` | `Verified GATE Scoring Engine: exact MCQ negative marking (-1/3, -2/3), MSQ all-or-nothing, and NAT tolerance verification, each covered by positive and negative test cases.` |
| `howIWork[0].id` / `.title` | `honest-judge` / `Zero Fake Greens (Honest-Judge)` | `verified-results` / `Honest Test Results` |
| `howIWork[0].detail` | `Every critical validator, scorer, and sandbox includes known-good PASS and deliberate-fail FAIL checks. When an engine is unavailable, systems report it honestly — never silent success.` | `Every critical validator and scorer is tested with both valid inputs and deliberately wrong ones. When a dependency is unavailable, the system reports it plainly — never a silent success.` |
| `howIWork[2].detail` | `G1–G10 repo governance: isolated feature branches (never code on master), collab/ review lanes, secret hygiene scans, and automated CI/CD gates on every push.` | `Structured delivery: isolated feature branches, documented review lanes, secret-hygiene checks and CI/CD gates on every push.` |
| `skills[ai].items[3].name` | `Multi-Agent Collab (G1–G10)` | `AI-assisted development workflows (multi-agent review)` |
| `achievements[harness-architect].title` | `Honest-Judge Harness (2,605 Assertions)` | `Verified Test Harness (2,605 Assertions)` |
| `achievements[harness-architect].detail` | `116 test files / 681 test cases / 2,605 assertions across 7 tracks with Prometheus/Grafana/Loki telemetry and zero fake-green passes.` | `116 test files / 681 test cases / 2,605 assertions across 7 tracks with Prometheus/Grafana/Loki telemetry — every pass backed by real assertions.` |
| `achievements[multi-agent-gov].title` | `Multi-Agent Governance (G1–G10)` | `AI-Assisted Delivery Governance` |
| `achievements[multi-agent-gov].detail` | `Authored the git-transported collab/ protocol coordinating Gemini, Z.ai, Qwen, and human Operator with strict branch & secret hygiene.` | `Designed a git-based review protocol coordinating multiple AI coding agents with human review, strict branch hygiene and secret scanning.` |
| `changelog[v1.2.0].note` | `Synced verified metrics from both resumes & Antigravity career blueprint: real LinkedIn link, 2M–4M TPS DCR impact, Observability skill tree, How I Work principles, and BGV-safe career timeline.` | `Synced verified experience metrics: real LinkedIn link, 2M–4M daily transaction impact, observability skill tree, working principles, and a verified career timeline.` |

### D.2 Components

| Location | Current | Replace with |
|---|---|---|
| `Header.tsx` badge | `STATIC $0` / `API LIVE` | Remove the badge from visitor UI (keep the mode in the `status` command). |
| `Header.tsx` `NAV_LINKS` labels | `BOSS · LABS · SKILLS · TROPHIES · LOG · DEVOPS · CONTACT` | `PROJECTS · LABS · SKILLS · CERTS · EXPERIENCE · DEVOPS · CONTACT` (ids unchanged). |
| `BossProjects.tsx` subtitle | `Production-grade flagship architectures built with strict G1–G10 multi-agent governance and honest-judge test verification.` | `Production-grade systems built with automated test gates, strict branch hygiene and AI-assisted, multi-agent code review.` |
| `HeroSection.tsx` ticker | Hard-coded spans incl. `116 FILES / 2,605 ASSERTIONS` and `MULTI-AGENT COLLAB PROTOCOL (G1–G10)` | Render from `meta.ticker` (D.1); duplicate copy `aria-hidden` (Q6). |
| `HeroSection.tsx` button | `EDIT VIA TERMINAL` visible to everyone | Owner-only: hide unless `portfolio_overrides_v1` exists or `?edit` is in the URL. |
| `HeroSection.tsx` tip | `Ctrl+K` | `Ctrl/⌘ + K` (B11). |
| `AchievementsAndLog.tsx` subtitle | `N UNLOCKED · Add more via add achievement` | `N CERTIFICATIONS & AWARDS` |
| `AchievementsAndLog.tsx` block | `PATCH NOTES / DEV LOG` | Move into `DevOpsSection.tsx` as `Site changelog` with the D.1 entries. |
| `ContactSection.tsx` card | `UPDATE LINKS IN 1 COMMAND … set social.linkedin …` | Remove the card. |
| `ContactSection.tsx` copy | `Fast redirects powered by FastAPI /go/* when online, or direct verified HTTPS links in zero-cost static mode.` | `Direct links to my GitHub, LinkedIn and e-mail.` |
| `ContactSection.tsx` form chip | `FASTAPI /api/v1/contact` / `STATIC FALLBACK` | Remove. |
| `ContactSection.tsx` static feedback | `Static $0 mode active — backend API is not connected here…` | Neutral e-mail-mode note per A7 (no green success styling for non-delivery). |
| `DevOpsSection.tsx` badge | `$0/MO · NO PUBLIC HIT COUNTER` | `AUTOMATED CI/CD · PRIVATE ANALYTICS` |
| `DevOpsSection.tsx` step 01 | `Branch-hygiene enforced (G9): feature branches cut from master, zero direct commits.` | `Feature branches with review before merge — no direct commits to main.` |
| `DevOpsSection.tsx` step 02 | `GitHub Actions (mirrored in Jenkinsfile) runs Vitest, pytest, Vite build, hex purge & G5 secret scan.` | `GitHub Actions runs frontend and backend tests, the production build, a design-token lint and a secret scan on every push.` |
| `DevOpsSection.tsx` remaining `$0/mo` mentions | — | May stay (plain cost fact inside the DevOps showcase); the A12 gate allows DevOpsSection matches. |

---

*End of spec. Reviewer: Qwen. Verdict: CHANGES_REQUESTED — execute WP1–WP9 and report against §8.*
