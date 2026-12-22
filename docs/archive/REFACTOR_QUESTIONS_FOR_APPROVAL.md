# Refactor Questions — Awaiting Your Input

Based on my analysis, I found clarifications needed before proceeding. Please answer these:

---

## 1️⃣ Python Lambda Functions Location

**Current state:** Python Lambda functions (`validate/`, `rules/`, `narrate/`, `render/`, `postcheck/`, `submit/`, `status/`) live in `src/` alongside TypeScript React code.

**Question:** Should I move them to a separate directory (e.g., `backend/lambdas/` or `aws/functions/`) to separate frontend from backend?

**Options:**
- A) **Keep in `src/`** — They're deployed as separate Lambda functions, keep as-is
- B) **Move to `backend/lambdas/`** — Create clear separation between frontend and backend
- C) **Move to `aws/`** — AWS-specific code in dedicated directory

**Recommendation:** Option B (separate directory) for clarity

---

## 2️⃣ AppTabContainer Component Split

**Current state:** `AppTabContainer.tsx` is likely large (header + tabs + main container + logic)

**Question:** How aggressive should the split be?

**Proposed split:**
- `AppHeader.tsx` — Logo, branding, reset button
- `TabBar.tsx` — Tab navigation logic
- `MainContainer.tsx` — Content wrapper and layout
- Keep `AppTabContainer.tsx` as a composition component

**Accept this split?** (Yes/No/Modify)

---

## 3️⃣ Documentation Reorganization

**Current state:** 60+ markdown files in root directory (mix of pitches, design specs, deployment, responsive design, tech stack, etc.)

**Question:** Move ALL markdown files except `README.md` to `docs/`?

**Proposed structure:**
```
docs/
├── pitch/                    # Pitch deck, market analysis
├── design/                   # Design system, responsive, UI
├── guides/                   # User guide, API reference, deployment
├── architecture/             # System design, pipeline, data flow
└── TECHNICAL_INDEX.md        # Main docs index
```

**Accept this structure?** (Yes/No/Modify)

---

## 4️⃣ Unused/Unclear Code

**Found items — verify before I proceed:**

| Item | Status | Used? | Action |
|------|--------|-------|--------|
| `src/common/` (Python files) | Backend constants/schema for Lambda | YES | Keep in new location |
| `src/submit/app.py` | Lambda function | YES | Reorganize with other Lambdas |
| `src/status/app.py` | Lambda function | YES | Reorganize with other Lambdas |
| `src/data/` directory | Did not find | UNCLEAR | Does this exist? |

**Please confirm:**
1. Are `submit/` and `status/` Lambda functions actively used?
2. Should I look for `data/` directory or was it deleted?

---

## 5️⃣ Git Workflow

**Question:** Should I create a new git branch for this refactor?

**Options:**
- A) **New branch** — `git checkout -b refactor/reorganize-codebase`
- B) **Direct to main** — Commit directly to current branch
- C) **No git** — Just reorganize without version control

**Recommendation:** Option A (new branch for safety)

**Accept?** (Yes/No)

---

## Summary

Once you answer these 5 questions, I will:

1. ✅ **Phase 1:** Reorganize documentation (no code changes)
2. ✅ **Phase 2:** Create new directory structure
3. ✅ **Phase 3:** Move files and update imports
4. ✅ **Phase 4:** Split large components
5. ✅ **Phase 5:** Extract custom hooks
6. ✅ **Phase 6:** Verify build, tests, functionality

**Expected outcome:** Cleaner, more navigable codebase with zero behavior changes.

---

**Please reply with:**
1. Answer to Question 1 (Python Lambda location)
2. Answer to Question 2 (AppTabContainer split)
3. Answer to Question 3 (Documentation structure)
4. Confirmation for Question 4 (Unused code)
5. Answer to Question 5 (Git workflow)

**Then I'll proceed with Phase 1!**

