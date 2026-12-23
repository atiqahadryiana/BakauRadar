<div align="center">

# 🌿 BakauRadar

### AI-assisted mangrove inspection & preliminary risk assessment<br>for Malaysia and Southeast Asia

![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python_3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![AWS](https://img.shields.io/badge/AWS_SAM-232F3E?style=for-the-badge)

<br>

<img src="https://open-sdg.org/sdg-translations/assets/img/goals/en/11.png" width="90" alt="SDG 11: Sustainable Cities and Communities">
<img src="https://open-sdg.org/sdg-translations/assets/img/goals/en/13.png" width="90" alt="SDG 13: Climate Action">
<img src="https://open-sdg.org/sdg-translations/assets/img/goals/en/14.png" width="90" alt="SDG 14: Life Below Water">
<img src="https://open-sdg.org/sdg-translations/assets/img/goals/en/15.png" width="90" alt="SDG 15: Life on Land">

<br><br>

[Overview](#-overview) · [Quick Start](#-quick-start) · [Testing](#-testing) · [Structure](#-project-structure) · [Docs](#-documentation)

</div>

---

## 🔭 Overview

**BakauRadar** pairs a static-export web workbench with a serverless Python backend to support mangrove field inspections.

| | Feature | Description |
|:-:|---|---|
| 🌱 | **4-layer validation** | Client-side ecological checks on inspection data |
| 📏 | **Rule-based scoring** | Deterministic condition and risk assessment |
| 🤖 | **AI synthesis** | Optional Groq, Gemini or OpenAI narrative |
| 📴 | **Offline fallback** | Works without an API key using the rules engine |
| ☁️ | **Serverless reports** | AWS SAM and Step Functions report generation |

### Backend pipeline

```mermaid
flowchart LR
    A[📝 Submit] --> B[✅ Validate]
    B --> C[📏 Rules]
    C --> D[🤖 Narrate]
    D --> E[🛡️ Postcheck]
    E --> F[📄 Render]
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 22+** and **npm** (`npm test` relies on `--experimental-strip-types`)
- **Python 3.12+** and `pip` (only for backend Lambdas and `pytest`)

### 1. Set up the environment

```bash
cp .env.local.example .env.local
```

> [!TIP]
> API keys are optional. Without one, the pipeline runs on the deterministic offline rules engine.

### 2. Run the web app

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

### 3. Build for production

```bash
npm run build   # static site is written to out/
```

### 4. Run the Python demo (optional)

```bash
pip install -r requirements.txt
python scripts/demo.py
```

---

## 🧪 Testing

| Scope | Command |
|---|---|
| TypeScript type check | `npx tsc --noEmit` |
| Pipeline unit tests (`src/lib/mangrovecare/__tests__/`) | `npm test` |
| Backend unit and integration tests (`tests/`) | `pytest -q` |

---

## 🗂 Project Structure

<details>
<summary><b>Click to expand the full tree</b></summary>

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

</details>

---

## 📚 Documentation

| Folder | Contents |
|---|---|
| `docs/architecture/` | System design, workflows and tech stack inventory |
| `docs/design/` | Botanical design system, responsive specs and accessibility notes |
| `docs/guides/` | Deployment, map/geolocation and operational guides |
| `docs/pitch/` | Hackathon briefs, pitch decks and review docs |
| `docs/archive/` | Historical refactor summaries and verification logs |

---

<div align="center">

🌊 **Protecting mangroves, one inspection at a time** 🌊

</div>
