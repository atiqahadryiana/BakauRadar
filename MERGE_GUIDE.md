# Merging refactor/reorganize-codebase → main

## Conflict Resolution Guide

This document explains how to resolve the merge conflicts when bringing the refactoring to `main`.

---

## Why Conflicts Exist

The refactoring branch (`refactor/reorganize-codebase`) **reorganized files** while `main` **may have continued development**. This creates conflicts in:

- Files that were **moved** (git tracks this as delete + create)
- Files that were **edited** on both branches differently
- Documentation files that **diverged** between branches

**Conflicted files:**
- BAKAURADAR_DEMO_VIDEO_SCRIPT.txt
- BAKAURADAR_JUDGES_BRIEF.txt
- DESIGN_SYSTEM.md
- demo_report_2026-12-06.md
- src/app/page.tsx
- src/components/MangroveCareApp.tsx
- src/render/app.py
- src/status/app.py
- src/submit/app.py
- src/validate/app.py
- (and Python cache files)

---

## Resolution Strategy

### Option 1: Keep Refactored Version (Recommended) ✅

If the refactor is the latest structural improvement, **keep the reorganized versions**:

```bash
cd c:\Users\adryi\Desktop\BakauRadar

# Start the merge (if not already in progress)
git merge main

# Or if already merging, resolve conflicts by keeping refactor version
git checkout --theirs .  # Keep refactor/reorganize-codebase version for all files

# Then manually verify specific files
git add .
git commit -m "merge: Bring refactor/reorganize-codebase to main

Keeping refactored structure as source of truth.
Conflicts resolved by prioritizing reorganized paths and updated imports.
"
```

### Option 2: Interactive Conflict Resolution

For more control, resolve conflicts file-by-file:

```bash
# See which files have conflicts
git status

# For each conflicted file:
git diff <filename>  # View the conflict

# Either accept theirs (refactor) or ours (main)
git checkout --theirs <filename>  # Accept refactor version
git checkout --ours <filename>    # Accept main version

git add <filename>
```

### Option 3: Abort and Rebase

If conflicts are too complex, abort and rebase instead:

```bash
git merge --abort

# Then rebase refactor onto main
git rebase main refactor/reorganize-codebase

# Resolve conflicts during rebase
# Then force-push (only if branch not shared)
git push -f origin refactor/reorganize-codebase
```

---

## Specific Conflict Guidance

### Documentation Files (BAKAURADAR_*.txt, DESIGN_SYSTEM.md, etc.)

**Decision:** Keep the **refactor version** (reorganized structure)

These files were moved to `docs/` subdirectories in the refactor. If `main` has edits, merge them manually later.

```bash
# Keep refactored versions
git checkout --theirs BAKAURADAR_DEMO_VIDEO_SCRIPT.txt
git checkout --theirs BAKAURADAR_JUDGES_BRIEF.txt
git checkout --theirs DESIGN_SYSTEM.md
git checkout --theirs demo_report_2026-12-06.md
```

**Manual merge needed for content:** If `main` has important content changes:
1. Keep refactored file structure
2. Manually copy content edits from main version
3. Apply to refactored location

### Code Files (src/app/page.tsx, src/components/MangroveCareApp.tsx)

**Decision:** Keep the **refactor version** (updated import paths)

The refactor updated all imports to point to new component locations. Main's version will have broken imports.

```bash
# Keep refactored versions with updated imports
git checkout --theirs src/app/page.tsx
git checkout --theirs src/components/common/MangroveCareApp.tsx
```

### Python Lambda Files (src/render/app.py, src/status/app.py, etc.)

**Decision:** Keep the **refactor version** (moved to backend/lambdas/)

The refactor moved these to `backend/lambdas/`. The `src/` versions on main are stale.

```bash
# Keep refactored versions (now in backend/lambdas/)
git checkout --theirs backend/lambdas/render/app.py
git checkout --theirs backend/lambdas/status/app.py
git checkout --theirs backend/lambdas/submit/app.py
git checkout --theirs backend/lambdas/validate/app.py

# Remove old src/ versions if they conflict
git rm src/render/app.py
git rm src/status/app.py
git rm src/submit/app.py
git rm src/validate/app.py
```

### Python Cache Files (__pycache__)

**Decision:** Remove these (they're generated)

```bash
# Remove all cache files
git rm "src/render/__pycache__/app.cpython-314.pyc"
git rm "src/status/__pycache__/*"
# ... etc for all pycache files
```

Alternatively, add to `.gitignore`:
```
__pycache__/
*.pyc
.pytest_cache/
```

---

## Step-by-Step Merge Process

### 1. Prepare for Merge

```bash
# Make sure working tree is clean
git status

# Update both branches
git fetch origin
```

### 2. Start the Merge

```bash
# If merging refactor into main
git checkout main
git pull origin main
git merge refactor/reorganize-codebase
```

### 3. Resolve Conflicts

```bash
# Option A: Accept all refactored versions (simplest)
git checkout --theirs .
git add .

# Option B: Resolve individually (more control)
# For each file: git diff <file> to see conflict
# Then: git checkout --theirs or --ours
```

### 4. Complete the Merge

```bash
# Review what will be committed
git status
git diff --cached

# Commit the merge
git commit -m "merge: Integrate refactor/reorganize-codebase into main

This merge brings the codebase reorganization to main:
- Docs moved to docs/ subdirectories
- Components organized into feature folders
- Backend Lambdas moved to backend/lambdas/
- All imports updated for new structure

Conflicts resolved by keeping refactored structure as source of truth.
"

# Push to origin
git push origin main
```

---

## Post-Merge Verification

After merging:

1. **Verify structure:**
   ```bash
   ls -la docs/
   ls -la src/components/
   ls -la backend/lambdas/
   ```

2. **Check for broken imports:**
   ```bash
   npm run build
   npm test
   ```

3. **Verify no duplicates:**
   ```bash
   # Should show nothing - old src/render, src/status should be gone
   git ls-files | grep "src/render/\|src/status/\|src/validate/" | head -20
   ```

4. **Test the app:**
   ```bash
   npm install
   npm run dev
   ```

---

## If Merge Gets Complicated

### Abort and Try Again

```bash
# Cancel the current merge
git merge --abort

# Try a fresh merge
git fetch origin
git checkout main
git pull origin main
git merge refactor/reorganize-codebase
```

### Squash Instead of Merge

If too many conflicts, squash the refactor into main:

```bash
git checkout main
git merge --squash refactor/reorganize-codebase
git commit -m "squash: Reorganize codebase structure"
# Loses commit history but cleaner result
```

### Rebase Alternative

```bash
# Rebase main onto refactor (opposite direction)
git rebase refactor/reorganize-codebase main

# Then push
git push -f origin main  # Force push (careful!)
```

---

## Communication Plan

Before merging, inform the team:

**Slack/Email Template:**
```
🔄 Code Reorganization Merge

We're merging the codebase refactoring to main.

Changes:
✅ Docs moved to docs/ subdirectories
✅ Components organized by feature in src/components/
✅ Backend Lambdas moved to backend/lambdas/

Impact:
- File paths changed (all imports already updated)
- No behavioral changes (feature parity maintained)
- Recommended: Pull and test after merge

Timeline:
- Merging: [TIME]
- Testing: [TIME]
- Rollout: [TIME]

Questions? See REFACTOR_SUMMARY.md or MERGE_GUIDE.md
```

---

## Rollback Plan

If merge causes issues:

```bash
# Revert the merge commit
git revert -m 1 <merge-commit-hash>

# Or reset to before merge
git reset --hard <commit-before-merge>
git push -f origin main  # Force push (only if necessary and coordinated)
```

---

## Expected Merge Results

After successful merge:

```
BakauRadar/
├── docs/                    # 50+ organized markdown files
│   ├── pitch/
│   ├── design/
│   ├── guides/
│   └── architecture/
├── src/
│   ├── app/
│   ├── components/          # Organized by feature
│   │   ├── layout/
│   │   ├── forms/
│   │   ├── assessment/
│   │   ├── report/
│   │   └── common/
│   ├── lib/
│   └── common/
├── backend/lambdas/         # 7 Lambda functions
│   ├── validate/
│   ├── rules/
│   ├── narrate/
│   ├── render/
│   ├── postcheck/
│   ├── submit/
│   └── status/
└── [other files]
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| **Merge seems stuck** | `git merge --abort` and restart |
| **Too many conflicts** | Use `git checkout --theirs .` to accept refactor version |
| **Can't find merged files** | Verify new locations: `git ls-files \| grep docs/` |
| **Build fails after merge** | Check imports: `npm run build` for detailed error |
| **Tests fail** | Update test file imports to new component paths |
| **TypeScript errors** | Run `npm run build` to identify broken paths |

---

## References

- **REFACTOR_SUMMARY.md** - What was reorganized
- **NEXT_STEPS.md** - Future improvements
- **docs/INDEX.md** - Documentation navigation

---

**Last updated:** December 23, 2026  
**Status:** Ready for merge  
**Confidence:** High (conflicts are expected and easily resolved)
