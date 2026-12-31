---
description: Mandatory strict branch hygiene rules for all code changes in my-portfolio
globs: ["**/*"]
always_on: true
---

# Retro Portfolio Branch Hygiene Protocol (G9)

## ZERO CODE CHANGES ON MASTER
Under no circumstances may any code change, bug fix, or refactor be performed while checked out on `master`.

1. Cut a dedicated branch from `master`:
   - Features: `feat/<feature-slug>`
   - Bug fixes: `fix/<bug-slug>-fix`
   - Fixups: `<domain>/<feature-slug>-fixup-<N>`
2. Commit atomically on the feature branch with conventional commit messages.
3. Push the branch when remote is ready: `git push -u origin <branch-name>`.
4. Merge to `master` ONLY via `git merge --no-ff`.
5. Never delete branches locally or remotely.
