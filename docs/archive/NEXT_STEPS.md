# BakauRadar - Recommended Next Steps After Refactoring

**Date:** December 23, 2026  
**Status:** Refactoring complete on `refactor/reorganize-codebase` branch  
**Current State:** Ready for merge to `main`

---

## Immediate Actions

### 1. Verify the Refactor Works ✅

Before merging, test the application:

```bash
npm install
npm run dev
```

Then manually test:
- [ ] Homepage loads correctly
- [ ] All tabs work (Inspection, Preview, Report)
- [ ] Form submission works
- [ ] Report generation works
- [ ] All UI components render correctly

### 2. Run Tests

```bash
npm test
```

Verify all TypeScript tests pass with the reorganized imports.

### 3. Build for Production

```bash
npm run build
```

Ensure the production build completes without errors.

### 4. Merge to Main

Once verified:

```bash
git push -u origin refactor/reorganize-codebase
# Then create a pull request and merge to main
```

---

## Recommended Future Improvements (Priority Order)

### High Priority 🔴

#### 1. Split Large Components
Several components are doing too much:

**`src/components/common/MangroveCareApp.tsx`**
- Size: ~1500+ lines
- Responsibilities: Form management, API calls, data display, export logic
- **Action:** Split into smaller sub-components:
  - `FormContainer.tsx` - Form state and submission
  - `DataDisplayContainer.tsx` - Display and export logic
  - Custom hooks: `useAssessment.ts`, `useFormState.ts`

**`src/components/layout/AppTabContainer.tsx`**
- Size: ~300+ lines
- Responsibilities: Tab state, layout, responsive design
- **Action:** Extract to:
  - `TabBar.tsx` - Tab navigation
  - `TabContent.tsx` - Content rendering

**`src/components/report/ReportPage.tsx`**
- Size: ~400+ lines
- Multiple sections that could be components
- **Action:** Create sub-components:
  - `ReportSection.tsx` - Individual section component
  - `ReportHeader.tsx` - Header area

#### 2. Extract Custom Hooks
Create a `src/lib/hooks/` directory for shared logic:

```
src/lib/hooks/
├── useAssessment.ts         # Assessment state management
├── useForm.ts              # Form state and validation
├── useMeasurements.ts      # Measurement conversion logic
├── useRegistryData.ts      # Registry/database queries
└── ...
```

**Benefits:**
- Reusable logic across components
- Easier to test business logic
- Cleaner component files
- Better separation of concerns

#### 3. Implement Backend Deployment Scripts
The Lambda functions are now in `backend/lambdas/` but lack deployment scripts:

```bash
backend/
├── lambdas/
├── deploy.sh              # Deployment script
├── Makefile               # Build targets
├── requirements.txt       # Python dependencies
└── infrastructure/        # Infrastructure-as-code (CDK or Terraform)
```

**Action:**
- [ ] Add `backend/deploy.sh` for deploying to AWS Lambda
- [ ] Create `backend/requirements.txt` consolidating dependencies
- [ ] Document how to deploy each Lambda function

### Medium Priority 🟡

#### 4. Component Story Documentation
Add JSDoc comments and Storybook stories:

```typescript
/**
 * FormGrid - A responsive grid layout for form fields
 * 
 * @component
 * @example
 * <FormGrid columns={2}>
 *   <FormField />
 *   <FormField />
 * </FormGrid>
 */
```

#### 5. API Route Organization
Consider organizing API routes by feature:

```
src/app/api/
├── assess/
│   ├── route.ts        # Main assessment endpoint
│   └── validate/       # Validation endpoint
├── registry/           # Registry endpoints
└── export/             # Export endpoints
```

#### 6. Constants and Configuration
Create a centralized config system:

```
src/config/
├── app.ts             # App configuration
├── ui.ts              # UI constants
├── api.ts             # API endpoints
└── env.ts             # Environment variables
```

### Low Priority 🟢

#### 7. Remove Dead Code
After refactoring and testing, audit for unused code:

```bash
# Install unused code detector
npm install --save-dev ts-morph unimported

# Find unused imports
unimported src/
```

#### 8. Update README.md
Add sections about:
- New project structure
- How to find things
- Component development guide
- Backend function documentation

---

## Git Workflow

### Merge This Refactor
```bash
git checkout main
git pull origin main
git merge refactor/reorganize-codebase
git push origin main
```

### For Future Improvements
Create feature branches from `main`:

```bash
# Split components
git checkout -b refactor/split-large-components

# Extract hooks  
git checkout -b refactor/extract-custom-hooks

# Backend deployment
git checkout -b feat/backend-deployment-scripts
```

---

## Testing Strategy

After refactoring, follow this testing order:

1. **Unit Tests** - Test individual functions and components
   ```bash
   npm test
   ```

2. **Component Tests** - Visual component verification
   - Run dev server: `npm run dev`
   - Test each page and component manually

3. **Integration Tests** - Test workflows
   - Form submission → Assessment → Preview → Report
   - Export functionality
   - All UI interactions

4. **End-to-End Tests** - Full user flows
   - Create new assessment from scratch
   - Verify all report sections

5. **Build Tests** - Production build
   ```bash
   npm run build
   ```

---

## Deployment Considerations

After merging to `main`:

1. **Frontend Deployment** - Update CI/CD pipeline if needed
   ```bash
   npm run build
   # Deploy to Vercel/AWS/your platform
   ```

2. **Backend Deployment** - Lambdas now in `backend/lambdas/`
   - Update deployment scripts to reference new paths
   - Update environment variables if path-based
   - Test Lambda deployments

3. **Documentation Deployment** - If you host docs
   - Point to `docs/INDEX.md` as entry point
   - Update documentation links in CD pipeline

---

## Code Quality Improvements

### Pre-commit Hooks
Add git hooks to prevent issues:

```bash
# Install husky
npm install --save-dev husky

# Add lint check
npm run build && npm test
```

### ESLint Configuration
Ensure ESLint rules reflect the new structure:
- Enforce import paths use path aliases (`@/components/*`)
- Flag relative imports between distant folders
- Warn on circular dependencies

### TypeScript Strict Mode
Consider enabling stricter TypeScript checks:
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

---

## Documentation Updates Needed

### Update README.md
Add these sections:
```markdown
## Project Structure

## Finding Components
- Form components in `src/components/forms/`
- Layout components in `src/components/layout/`
- etc.

## Backend Functions
Lambdas are in `backend/lambdas/`

## Development Guide
How to add new components, features, etc.
```

### Update Contributing Guide
- Document the new folder structure
- Explain where to place new components
- Link to `docs/INDEX.md` for documentation

---

## CI/CD Pipeline Updates

If you have GitHub Actions, GitLab CI, or similar:

1. **Update build paths** - If Lambdas are built separately
2. **Update test commands** - Point to new locations
3. **Update deployment** - Deploy frontend and backend separately
4. **Update path patterns** - If using path-based triggers

---

## Success Criteria

You'll know the refactoring is a success when:

✅ All tests pass  
✅ Build completes without errors  
✅ Application behaves exactly as before  
✅ Developers can find components easily  
✅ New features fit naturally into folder structure  
✅ CI/CD pipeline works unchanged  
✅ Deployment process unchanged  

---

## Summary

The refactoring is **complete and merged**. The next phase is:

1. **Verify** - Test thoroughly (1-2 hours)
2. **Merge** - To main branch (5 minutes)
3. **Deploy** - To production if applicable (varies)
4. **Improve** - Tackle the high-priority items above

---

## Questions or Issues?

If you encounter problems:

1. **TypeScript errors** - Check import paths are updated
2. **Components not found** - Verify they were moved to new location
3. **Build failures** - Check `next.config.ts` for path aliases
4. **Tests failing** - Verify test imports point to new locations

Refer back to `REFACTOR_SUMMARY.md` for complete details on what changed.

---

**Last updated:** December 23, 2026
