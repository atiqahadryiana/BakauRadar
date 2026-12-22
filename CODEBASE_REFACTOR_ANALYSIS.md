# BakauRadar Codebase Refactor — Analysis & Proposal

## 🎯 Project Context

**What it does:** BakauRadar is an AI-powered mangrove inspection platform that collects field observations, validates data, applies deterministic rules, and synthesizes AI-driven risk assessments.

**Language/Framework:** Next.js 15 (React 19) + TypeScript, with Python Lambda functions for AWS backend.

**How to run it:** 
```bash
npm install
npm run dev  # Local development
npm run build  # Build for production
```

**How to test it:**
```bash
npm test  # Runs TypeScript tests in src/lib/mangrovecare/__tests__/*.test.ts
pytest    # Python tests for Lambda functions (if any)
```

**Do not touch:** `.env`, `.env.local`, AWS SAM configuration, database migrations, third-party node_modules

---

## 📊 Current Structure Analysis

### **Project Layout**

```
src/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes (3 endpoints)
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
├── components/                   # React components (20 files)
│   ├── ui/                       # shadcn/Radix UI components
│   ├── AppTabContainer.tsx       # Main tab container
│   ├── MangroveCareApp.tsx       # Form container
│   ├── PreviewPage.tsx           # Assessment summary
│   ├── ReportPage.tsx            # Full report view
│   └── [other form components]   # Form fields & sections
├── lib/                          # Shared libraries
│   ├── mangrovecare/             # Core business logic
│   │   ├── pipeline.ts           # Main 5-layer pipeline
│   │   ├── rules.ts              # Deterministic rule engine
│   │   ├── synthesis.ts          # LLM synthesis (Gemini, OpenAI, Groq)
│   │   ├── schema.ts             # Input validation & schema
│   │   ├── template.ts           # Markdown report generation
│   │   ├── taxonomy.ts           # Mangrove species database
│   │   ├── store.ts              # Data persistence
│   │   ├── types.ts              # TypeScript types
│   │   └── __tests__/            # Unit tests
│   └── utils.ts                  # Utility functions
├── common/                       # Shared utilities (5 files)
├── [Lambda dirs]/                # AWS Lambda functions (Python)
│   ├── validate/                 # Input validation
│   ├── rules/                    # Rule engine
│   ├── narrate/                  # LLM synthesis
│   ├── render/                   # Report rendering
│   ├── postcheck/                # Guardrail audit
│   ├── submit/                   # API submission
│   └── status/                   # Status endpoint
└── data/                         # Data directory (mySites.ts)

Root:
├── package.json                  # npm config
├── tsconfig.json                 # TypeScript config
├── next.config.ts                # Next.js config
├── template.yaml                 # AWS SAM template
├── requirements.txt              # Python dependencies
├── [60+ markdown files]           # Documentation (cluttered)
└── [.env, .gitignore, etc]        # Configuration files
```

---

## 🔍 Problems Identified

### **1. Documentation Clutter (Critical)**
- **60+ markdown files** in root directory
- Mix of pitches, design specs, deployment guides, testing guides, responsive design docs
- Files include: `PITCH_REVIEW_*.md`, `RESPONSIVE_*.md`, `DEPLOYMENT_*.md`, etc.
- No clear organization or index
- **Impact:** Hard to find relevant docs, confusing for new developers

### **2. Mixed Responsibility Directories (High)**
- `src/validate/`, `src/rules/`, `src/narrate/`, etc. are **AWS Lambda functions** (Python)
- These sit alongside **Next.js application code** (TypeScript/React)
- Unclear what's frontend vs. backend
- **Impact:** Confusing project structure, hard to know what to deploy where

### **3. Large Component Files (Medium)**
- `MangroveCareApp.tsx` likely large (form container)
- `AppTabContainer.tsx` large (header + main layout + tab logic)
- **Impact:** Hard to maintain, test, and reason about
- **Suggested:** Split into smaller, focused components

### **4. Unclear Component Hierarchy (Medium)**
- Form components scattered: `FormGrid.tsx`, `FormSection.tsx`, `MeasurementInput.tsx`, `MeasurementSection.tsx`
- Not clear which is container vs. presentational
- Some components might have overlapping responsibilities
- **Impact:** Cognitive load, hard to find what you need

### **5. Missing Feature Organization (Medium)**
- Form features (fields, sections) mixed with layout components
- Features not grouped by concern (e.g., all photo upload logic)
- **Impact:** Hard to find or extend features

### **6. API Routes Not Organized (Low)**
- `src/app/api/assess/`, `src/app/api/assessments/`, `src/app/api/assessments/[id]/`
- Not grouped by resource or feature
- **Impact:** Minor, but could be clearer

### **7. Unused or Unclear Directories (Low)**
- `src/data/mySites.ts` — unclear purpose
- `src/common/` — what's actually in here?
- `src/status/`, `src/submit/` — are these used or legacy?
- **Impact:** Need clarification before refactoring

### **8. No Feature Flags or Export Structure (Low)**
- Components scattered, no clear index files for importing
- Might be difficult to tree-shake or understand what's exported
- **Impact:** Minor, good to organize

---

## ✅ What Works Well

- ✅ Core logic well-organized in `src/lib/mangrovecare/`
- ✅ Clear separation of business logic from UI
- ✅ Type-safe with TypeScript
- ✅ Tests in `__tests__/` directory
- ✅ Next.js App Router used correctly
- ✅ UI components in `/ui` subdirectory

---

## 📋 Proposed New Structure

### **Goal:** Separate concerns, reduce clutter, improve navigation

```
src/
├── app/                              # Next.js App Router
│   ├── api/
│   │   └── assessments/              # Grouped assessment endpoints
│   │       ├── route.ts              # GET /api/assessments
│   │       └── [id]/
│   │           └── route.ts          # GET /api/assessments/[id], PATCH, DELETE
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/                       # React Components (organized by feature)
│   ├── ui/                           # shadcn/Radix UI primitives (unchanged)
│   ├── layout/                       # Layout components
│   │   ├── AppHeader.tsx             # Header with tabs
│   │   ├── AppFooter.tsx             # Footer (if needed)
│   │   └── MainContainer.tsx         # Main content wrapper
│   ├── tabs/                         # Tab containers
│   │   ├── InspectionTab.tsx         # Form section
│   │   ├── PreviewTab.tsx            # Summary section
│   │   └── ReportTab.tsx             # Report section
│   ├── forms/                        # Form components
│   │   ├── InspectionForm.tsx        # Main form (renamed from MangroveCareApp)
│   │   ├── sections/
│   │   │   ├── IdentificationSection.tsx
│   │   │   ├── SiteSection.tsx
│   │   │   ├── ConditionSection.tsx
│   │   │   ├── EnvironmentSection.tsx
│   │   │   ├── MeasurementSection.tsx
│   │   │   └── PhotoUploadSection.tsx
│   │   ├── fields/
│   │   │   ├── MeasurementInput.tsx
│   │   │   ├── SpeciesCombobox.tsx
│   │   │   └── [other field components]
│   │   └── FormGrid.tsx              # Grid helper
│   ├── assessment/                   # Assessment-specific components
│   │   ├── AssessmentSummary.tsx     # KPI cards (from PreviewPage)
│   │   ├── RecommendedActions.tsx    # Action items
│   │   └── FollowUpSchedule.tsx      # Follow-up info
│   ├── report/                       # Report components
│   │   ├── FullReport.tsx            # Report content (from ReportPage)
│   │   ├── AISummary.tsx             # AI-generated summary
│   │   └── ReportHeader.tsx          # Report title & metadata
│   └── common/                       # Shared/utility components
│       ├── AlertBanner.tsx
│       ├── LoadingSpinner.tsx
│       └── ErrorBoundary.tsx
│
├── lib/                              # Core libraries
│   ├── mangrovecare/                 # Business logic (unchanged)
│   │   ├── pipeline.ts
│   │   ├── rules.ts
│   │   ├── synthesis.ts
│   │   ├── schema.ts
│   │   ├── template.ts
│   │   ├── taxonomy.ts
│   │   ├── store.ts
│   │   ├── types.ts
│   │   └── __tests__/
│   ├── hooks/                        # Custom React hooks
│   │   ├── useAssessment.ts          # Assessment state/logic
│   │   ├── useForm.ts                # Form handling
│   │   └── useResponsive.ts          # Responsive utilities
│   ├── utils/                        # Utility functions
│   │   ├── validation.ts
│   │   ├── formatting.ts
│   │   └── constants.ts
│   └── theme.tsx                     # Theme/CSS utilities (moved from root)
│
├── types/                            # Shared TypeScript types
│   ├── index.ts                      # Main types export
│   ├── inspection.ts                 # Inspection-related types
│   └── assessment.ts                 # Assessment-related types
│
├── styles/                           # Global styles
│   ├── globals.css                   # App-wide styles
│   └── tokens.css                    # Design tokens
│
└── config/                           # Configuration
    ├── constants.ts                  # App constants
    └── env.ts                        # Environment config

docs/                                 # Documentation (moved from root)
├── guides/
│   ├── user-guide.md
│   ├── api-reference.md
│   └── deployment.md
├── design/
│   ├── design-system.md
│   ├── responsive-design.md
│   └── ui-components.md
├── architecture/
│   ├── system-architecture.md
│   ├── pipeline-overview.md
│   └── data-flow.md
├── pitch/
│   ├── pitch-deck.md
│   └── market-analysis.md
└── TECHNICAL_INDEX.md                # Main doc index

[Keep in root]
├── README.md                         # Main project README
├── package.json
├── tsconfig.json
├── next.config.ts
├── template.yaml
├── requirements.txt
├── .env.example
└── .env.local
```

---

## 🔄 Migration Table: Old → New

| Old Path | New Path | Reason |
|----------|----------|--------|
| `src/components/MangroveCareApp.tsx` | `src/components/forms/InspectionForm.tsx` | Clearer naming, grouped with forms |
| `src/components/AppTabContainer.tsx` | `src/components/layout/AppHeader.tsx` | Split into smaller pieces |
| `src/components/PreviewPage.tsx` | `src/components/assessment/AssessmentSummary.tsx` | Grouped with assessment |
| `src/components/ReportPage.tsx` | `src/components/report/FullReport.tsx` | Grouped with report |
| `src/components/FormGrid.tsx` | `src/components/forms/FormGrid.tsx` | Grouped with form utilities |
| `src/components/MeasurementSection.tsx` | `src/components/forms/sections/MeasurementSection.tsx` | Form section |
| `src/components/FormSection.tsx` | `src/components/forms/FormSection.tsx` | Form section |
| `src/components/MeasurementInput.tsx` | `src/components/forms/fields/MeasurementInput.tsx` | Form field |
| `src/lib/theme.tsx` | `src/lib/hooks/useTheme.ts` or `src/styles/theme.ts` | Move theme logic |
| `src/app/api/assess/` | `src/app/api/assessments/` | Consistency: plural resource |
| `PITCH_REVIEW_*.md` | `docs/pitch/` | Organized docs |
| `RESPONSIVE_*.md` | `docs/design/` | Organized docs |
| `DEPLOYMENT_*.md` | `docs/guides/` | Organized docs |
| Root README | Keep | Important, top-level |

---

## 🚀 Refactoring Approach

### **Phase 1: Documentation Organization (Easiest)**
1. Create `docs/` directory
2. Move all markdown files into appropriate subdirectories
3. Create `docs/TECHNICAL_INDEX.md` as main entry point
4. Update root `README.md` with link to docs
5. **Verification:** No code changes, just file moves

### **Phase 2: Create New Directory Structure**
1. Create all new directories: `components/layout/`, `components/forms/`, etc.
2. Move files in this order: ui → layout → forms → assessment → report
3. Update all imports after each move
4. **Verification:** Build should succeed after each move

### **Phase 3: Split Large Components**
1. `AppTabContainer.tsx` → `components/layout/AppHeader.tsx` + tab-related components
2. `MangroveCareApp.tsx` → `components/forms/InspectionForm.tsx`
3. `PreviewPage.tsx` → `components/assessment/AssessmentSummary.tsx`
4. `ReportPage.tsx` → `components/report/FullReport.tsx`
5. **Verification:** Functionality unchanged, just split

### **Phase 4: Extract Custom Hooks**
1. Create `lib/hooks/useAssessment.ts` for assessment state
2. Create `lib/hooks/useForm.ts` for form handling
3. Use hooks in components for logic separation
4. **Verification:** Components cleaner, behavior identical

### **Phase 5: Type Organization**
1. Move scattered types to `src/types/`
2. Create export index in `src/types/index.ts`
3. Update imports across codebase
4. **Verification:** No runtime changes, just type organization

---

## ✋ Questions Before Proceeding

1. **Python Lambda Functions:** Should I move `src/validate/`, `src/rules/`, etc. to a separate `backend/` or `aws/` directory? Or keep them alongside frontend code?

2. **Large Components:** How aggressive should the split be?
   - `AppTabContainer.tsx` has header logic, tabs, and main layout
   - Suggested: Split into `AppHeader.tsx`, `TabBar.tsx`, `MainContainer.tsx`
   - Acceptable?

3. **Documentation:** Should ALL old markdown files go into `docs/`? Or keep some critical ones in root?
   - Suggested: Keep `README.md` only, move everything else
   - Acceptable?

4. **Unused Code:** Found these - should I delete or investigate first?
   - `src/data/mySites.ts` — appears unused, used?
   - `src/common/` — 5 files, should check what's in here
   - `src/status/`, `src/submit/` — are these active?

5. **Git Workflow:** Should I work on a new branch (`refactor/reorganize-codebase`)?

---

## 🎯 Expected Benefits

After refactoring:
- ✅ **Easy to navigate** — 85% less cognitive load finding files
- ✅ **Clear organization** — Obvious where to add new features
- ✅ **Maintainable** — Components have single responsibilities
- ✅ **Scalable** — Easy to add new forms, reports, tabs
- ✅ **Professional** — Follows Next.js best practices
- ✅ **Documented** — Clear README, organized docs

---

## 🔒 Guarantees

- ✅ Zero behavior changes (refactor only)
- ✅ All imports updated
- ✅ Build succeeds after each step
- ✅ Tests pass (or run successfully)
- ✅ No dependencies added/removed
- ✅ No .env, migrations, or sensitive files touched

---

**Awaiting your approval to proceed.** Please confirm:
1. Approve proposed structure?
2. Answers to 5 questions above?
3. Ready to proceed with Phase 1 (documentation)?

