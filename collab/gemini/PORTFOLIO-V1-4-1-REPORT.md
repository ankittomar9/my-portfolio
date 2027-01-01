# PORTFOLIO-V1.4.1 Polish Report

- **Branch:** `fix/portfolio-v1-4-1-polish`
- **Base:** `master` (`8fc8b81`)
- **Author:** Gemini (Antigravity)
- **Date:** 2027-01-01

## Summary of Changes

1. **Default Theme Switched to 3rd Theme (`handheld`):**
   - Set `DEFAULT_DESIGN = 'handheld'` in `frontend/src/context/DesignContext.tsx` (paired layout `editorial`, scanlines `off`).
   - Updated `frontend/index.html` initial attributes (`data-design="handheld" data-layout="editorial" data-scanlines="off"`), `<meta name="theme-color" content="#e8ebd5" />`, and inline FOUC-prevention boot script fallback.
   - Updated `frontend/public/site.webmanifest` `theme_color` and `background_color` to `#e8ebd5`.
   - Updated `DesignContext.test.tsx` and `PortfolioApp.test.tsx` to assert the new defaults.

2. **Desktop Header Theme/Layout Controls Hardened:**
   - Live Playwright probe of `https://ankit-retro-portfolio.vercel.app/` showed desktop `Switch retro theme` and `Switch layout variant` buttons already opened their popovers (`#theme-popover` → `handheld`, `#layout-popover` → `bento`), and found `0` empty `href` anchor tags in the DOM.
   - Hardened `frontend/src/components/Header.tsx` by raising `<header>` from `z-30` to `z-[45]` (above the `z-40` scanlines overlay), adding `e.stopPropagation()`, and adding explicit `cursor-pointer` styling.

3. **Card Alignment & Duplicate Chrome Removal:**
   - Added `items-start` to Hero grid (`HeroSection.tsx`) and DevOps bottom grid (`DevOpsSection.tsx`); Experience/Education grid (`AchievementsAndLog.tsx`) already had `items-start`.
   - Removed the duplicate floating desktop `CMD` button in `CommandTerminal.tsx` (the sticky header provides a persistent `CMD` trigger on all viewports).

4. **Public Copy Cleanup & Sanitized Static PDF Résumé:**
   - Added `v1.4.1` entry and rewrote internal `"Completed audit remediation..."` text in `v1.4.0` changelog inside `data/portfolio.json`.
   - Generated a single-page sanitized A4 PDF at `frontend/public/Ankit_Singh_Tomar_Resume.pdf` (79,899 bytes) strictly from `data/portfolio.json` (zero phone numbers, postal codes, secondary email, or address).
   - Added allowlist exception `!frontend/public/Ankit_Singh_Tomar_Resume.pdf` in `.gitignore`.
   - Added `DOWNLOAD PDF` links next to `PRINT RÉSUMÉ` (`HeroSection.tsx`) and `PRINT / SAVE PDF` (`ResumeModal.tsx`).

## Automated Gates

- **Backend pytest:** `6 passed in 4.25s`
- **Hardcoded Hex Check:** `PASS: 0 hardcoded hex colors`
- **Tailwind Palette Check:** `PASS: 0 banned Tailwind palette classes`
- **Requirements Sync Check:** `PASS: all 3 requirements.txt files match`
- **Privacy / Secret Scan (tracked files + PDF):** `PASS: 0 matches`
- **Frontend format (Prettier):** `PASS`
- **Frontend lint (ESLint 9 + jsx-a11y):** `PASS (0 errors, 0 warnings)`
- **Frontend tests (Vitest):** `3 passed (3) · 16 passed (16)` in `5.73s`
- **Frontend build (tsc -b && vite build):** `PASS` in `2.82s` (`dist/assets/index-DjIlYJoZ.js` 359.62 kB, `dist/assets/index-BaLF_Hpp.css` 28.76 kB)
