# GEMINI.md — Operating Guidelines for Retro Portfolio

You are working on Ankit Singh Tomar's Retro Gaming Portfolio (`my-portfolio`).

## 1. Strict Branch Hygiene (G9)
- **Never edit or commit code directly on `master`.**
- Always cut a dedicated branch (`feat/<slug>`, `fix/<slug>-fix`, `<domain>/<slug>-fixup-<N>`).
- Commit atomically, push branches to origin when remote is configured, merge with `--no-ff`, and **never delete branches**.

## 2. Theme & Color Discipline
- All colors MUST come from CSS custom properties in `frontend/src/index.css` scoped under `[data-design="arcade" | "cyber" | "handheld"]`.
- Zero hardcoded hex literals outside `index.css` and `DESIGN_META` swatches in `DesignContext.tsx`.

## 3. Honest-Judge Testing (G3, G4)
- Every parser, validator, theme context, and backend endpoint needs both known-good (`PASS`) and deliberately-wrong (`FAIL`) tests.
- Report exact 4-number metrics (`files / test-cases / assertions / failures`) in `collab/gemini/<TASK-ID>-REPORT.md`.
- Verify:
  - Frontend: `cd frontend && npm test -- --run` and `npm run build`
  - Backend: `python -m pytest backend/tests`

## 4. Privacy & Secret Hygiene (G5)
- Never commit `.env`, admin tokens, phone numbers, `CPJavaLearning/`, or `.docx` files.
- Fail closed on backend admin endpoints (`403` when `PORTFOLIO_ADMIN_TOKEN` is unset or mismatched).
