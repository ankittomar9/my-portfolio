# COLLAB-PROTOCOL — Multi-Agent Repo Collaboration

**Status:** Active Governance Protocol  
**Participants:** Gemini / Antigravity (Executor), Z.ai (Architect/Auditor), Qwen (Independent Reviewer), Operator (Human Decision Maker).

## 1. Directory Structure
```text
collab/
  README.md                 <- This protocol
  AUDIT-PROTOCOL.md         <- Verification pillars & gate checklist
  gemini/                   <- Execution reports, PR specs (writable by Gemini / Antigravity)
  z/                        <- System specs, architectural audits, adjudications (writable by Z.ai)
  qwen/                     <- Independent reviews, 2nd pair of eyes (writable by Qwen)
  operator/                 <- Directives, acceptance verdicts (writable by Human Operator)
```

## 2. Rules (G8)
1. **Write Isolation**: Each agent writes strictly inside `collab/<agent>/`. Never edit another agent's files.
2. **File Naming**: `<TASK-ID>-<TYPE>.md` (e.g., `collab/gemini/PORTFOLIO-V1-REPORT.md`).
3. **Header Standard**:
   ```markdown
   # [TASK-ID] [Title]
   - **Author**: [Agent Name]
   - **Date**: [YYYY-MM-DD]
   - **Base Commit**: [Short Commit Hash]
   - **Verdict**: [READY_FOR_AUDIT | APPROVED | CHANGES_REQUESTED | IN_PROGRESS]
   ```
4. **Review Cycle**:
   `Operator Directive -> Execution & Report (Gemini) -> Independent Review (Qwen) -> Audit & Verdict (Z.ai) -> Operator Ack`
5. **Secret Hygiene (G5)**: Never commit tokens, passwords, phone numbers, or raw `.env` dumps inside `collab/`.
