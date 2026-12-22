# BakauRadar

**AI-assisted mangrove inspection & preliminary risk assessment platform for Malaysia and Southeast Asia.**

BakauRadar combines a static-export Next.js 15 workbench (client-side 4-layer ecological validation, deterministic rule scoring, and optional Groq/Gemini/OpenAI synthesis with offline fallback) with an AWS SAM / Step Functions Python backend for serverless report generation.

---

## Project Structure

```text
BakauRadar/
├── next.config.ts                  # Next.js configuration (static export -> out/)
├── tsconfig.json                   # TypeScript configuration (@/* -> ./src/*)
├── postcss.config.mjs              # Tailwind CSS v4 PostCSS plugin
├── package.json                    # Frontend dependencies and npm scripts
├── requirements.txt                # Python backend & test dependencies
├── samconfig.toml                  # AWS SAM deployment settings
├── policy.json                     # S3 bucket policy for frontend hosting
├── .env.local.example              # Environment variable template
│
├── public/                         # Static images (logos & background)
├── src/
│   ├── app/                        # Next.js App Router entry & global CSS
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── page-client.tsx
│   ├── components/
│   │   ├── layout/                 # Shell, tab navigation, theme toggle/script
│   │   │   ├── AppTabContainer.tsx
│   │   │   ├── ThemeScript.tsx
│   │   │   └── ThemeToggle.tsx
│   │   ├── inspection/             # Inspection form & field input components
│   │   │   ├── InspectionForm.tsx
│   │   │   ├── InspectionSections.tsx
│   │   │   ├── inspectionDefaults.ts
│   │   │   ├── formStyles.ts
│   │   │   ├── TreeIdInput.tsx
│   │   │   ├── SpeciesCombobox.tsx
│   │   │   ├── SitePlotSection.tsx
│   │   │   ├── MapPicker.tsx
│   │   │   └── PhotoUpload.tsx
│   │   └── report/                 # Assessment preview, full report & AI summary
│   │       ├── PreviewPage.tsx
│   │       ├── ReportPage.tsx
│   │       ├── AiSummaryPanel.tsx
│   │       └── reportStyles.ts
│   ├── data/
│   │   └── malaysiaSites.ts        # Malaysian mangrove reserves & state bounds
│   ├── lib/
│   │   ├── ai/
│   │   │   └── groqSummary.ts      # Groq narrative prompt & parser
│   │   ├── geo/
│   │   │   └── coordinates.ts      # Coordinate validation & ALS map style helpers
│   │   ├── mangrovecare/           # Core 4-layer inspection pipeline & unit tests
│   │   ├── supabase/
│   │   │   └── storage.ts          # Optional Supabase photo storage client
│   │   ├── theme/
│   │   │   └── ThemeProvider.tsx   # Light/dark/system theme context
│   │   └── utils.ts
│   └── styles/
│       └── tokens.css              # Design tokens & theme variables
│
├── backend/
│   ├── template.yaml               # AWS SAM template (API Gateway, Step Functions, Lambdas)
│   └── lambdas/
│       ├── shared/                 # Shared constants & narrative JSON schema
│       ├── validate/               # Input validation Lambda
│       ├── rules/                  # Deterministic condition & risk rule engine
│       ├── narrate/                # AWS Bedrock narrative Lambda
│       ├── postcheck/              # Hallucination & guardrail verification Lambda
│       ├── render/                 # Markdown report renderer (DynamoDB + S3)
│       ├── submit/                 # POST /assessments handler
│       └── status/                 # GET /assessments/{assessment_id} handler
│
├── tests/                          # Pytest suite for backend Lambdas & pipeline
├── scripts/
│   ├── demo.py                     # Local Python pipeline demo
│   └── print-test.mjs              # Playwright A4 PDF print-fit check
├── frontend/                       # Legacy static HTML/Leaflet prototype
└── docs/                           # Architecture, design, guides, pitch & archive docs
```

---

## How to Run

### Prerequisites
- **Node.js 22+** (required for `npm test` with `--experimental-strip-types`) and **npm**
- **Python 3.12+** and `pip` (only required for backend Lambdas / `pytest`)

### 1. Environment Setup
Copy `.env.local.example` to `.env.local` and configure any optional keys:

```bash
cp .env.local.example .env.local
```

> Without an API key, the inspection pipeline automatically runs using the deterministic offline rules engine.

### 2. Run the Web App Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### 3. Production Build (Static Export)

```bash
npm run build
```

This outputs the static site to `out/`.

### 4. Local Python Pipeline Demo (Optional)

```bash
pip install -r requirements.txt
python scripts/demo.py
```

---

## How to Test

### TypeScript Type Check & Pipeline Unit Tests

```bash
npx tsc --noEmit
npm test
```

`npm test` runs Node's built-in test runner against `src/lib/mangrovecare/__tests__/*.test.ts`.

### Python Backend Unit & Integration Tests

```bash
pytest -q
```

`pytest` runs all backend Lambda and pipeline integration tests in `tests/`.

---

## Documentation

Additional design specs, deployment guides, architecture notes, and pitch materials are organized under `docs/`:
- `docs/architecture/` — System design, workflows, and tech stack inventory
- `docs/design/` — Botanical design system, responsive specs, and accessibility notes
- `docs/guides/` — Deployment, map/geolocation, and operational guides
- `docs/pitch/` — Hackathon briefs, pitch decks, and review docs
- `docs/archive/` — Historical refactor summaries and verification logs
