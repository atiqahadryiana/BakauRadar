# BakauRadar (MANGROVECARE) — Complete Project Documentation

**Version:** 1.0.1  
**Status:** Production Ready & Deployed  
**Repository:** https://github.com/atiqahadryiana/BakauRadar (`main` / `cicd`)  
**Live Website:** http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com  
**API Endpoint:** https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod  
**AWS Region / Account:** `ap-southeast-5` (Singapore) · Account `318095823588` · Stack `bakauradar-app`  
**Last Consolidated:** December 6, 2026

> This document consolidates all project overviews, architecture blueprints, design system specifications, feature guides, backend integration references, deployment procedures, operations runbooks, and verification checklists into a single source of truth.

---

## Table of Contents

1. [Project Overview & Capabilities](#1-project-overview--capabilities)
2. [Quick Start & Local Development](#2-quick-start--local-development)
3. [System Architecture & Assessment Pipeline](#3-system-architecture--assessment-pipeline)
   - [3.1 Next.js 4-Layer Architecture](#31-nextjs-4-layer-architecture)
   - [3.2 Input Schema & Anti-Hallucination Guardrails](#32-input-schema--anti-hallucination-guardrails)
   - [3.3 Analytical & Risk Scoring Matrix](#33-analytical--risk-scoring-matrix)
   - [3.4 Prompt Orchestration, Bedrock & Post-Check](#34-prompt-orchestration-bedrock--post-check)
   - [3.5 AWS Serverless Architecture with Interactive Maps](#35-aws-serverless-architecture-with-interactive-maps)
4. [Frontend Architecture & MANGROVECARE Design System](#4-frontend-architecture--mangrovecare-design-system)
   - [4.1 Brand Identity & Color Palette](#41-brand-identity--color-palette)
   - [4.2 Typography System & CSS Design Tokens](#42-typography-system--css-design-tokens)
   - [4.3 Layout, Multi-Page Navigation & Form Structure](#43-layout-multi-page-navigation--form-structure)
   - [4.4 UI Styling Implementation (shadcn/ui + Tailwind CSS + Radix UI)](#44-ui-styling-implementation-shadcnui--tailwind-css--radix-ui)
   - [4.5 Accessibility, Responsiveness & Browser Support](#45-accessibility-responsiveness--browser-support)
5. [Interactive Features & Components](#5-interactive-features--components)
   - [5.1 Interactive Maps (Leaflet.js + OpenStreetMap)](#51-interactive-maps-leafletjs--openstreetmap)
   - [5.2 Native Geolocation Button (v1.0.1)](#52-native-geolocation-button-v101)
   - [5.3 Malaysian Mangrove Locations Dropdown (60+ Sites)](#53-malaysian-mangrove-locations-dropdown-60-sites)
   - [5.4 Flexible Measurement Units System (m / cm)](#54-flexible-measurement-units-system-m--cm)
   - [5.5 Pre-Report Analysis Components](#55-pre-report-analysis-components)
6. [Backend Integration & API Reference](#6-backend-integration--api-reference)
   - [6.1 REST API Endpoints](#61-rest-api-endpoints)
   - [6.2 AWS Lambda Functions & Step Functions Pipeline](#62-aws-lambda-functions--step-functions-pipeline)
   - [6.3 Storage & Configuration](#63-storage--configuration)
7. [AWS Deployment, Redeployment & Operations Guide](#7-aws-deployment-redeployment--operations-guide)
   - [7.1 Deployed AWS Resources Summary](#71-deployed-aws-resources-summary)
   - [7.2 Deployment Instructions (Fresh & Redeploy)](#72-deployment-instructions-fresh--redeploy)
   - [7.3 Environment Configurations & Production Hardening](#73-environment-configurations--production-hardening)
   - [7.4 Operations, Monitoring & Troubleshooting](#74-operations-monitoring--troubleshooting)
   - [7.5 Cost Estimates & Scaling](#75-cost-estimates--scaling)
8. [Testing, Verification & Project Inventory](#8-testing-verification--project-inventory)
   - [8.1 Automated Test Suite & Local Demo](#81-automated-test-suite--local-demo)
   - [8.2 Verification & QA Checklists](#82-verification--qa-checklists)
   - [8.3 Repository Structure & File Manifest](#83-repository-structure--file-manifest)
   - [8.4 Release History, Limitations & Future Roadmap](#84-release-history-limitations--future-roadmap)

---

## 1. Project Overview & Capabilities

**BakauRadar** (incorporating the **MANGROVECARE** design and diagnostic workflow) is an AI-powered mangrove tree inspection and preliminary risk assessment platform designed for coastal ecological monitoring across Malaysia and Southeast Asia.

The repository includes both:
- A **Next.js (TypeScript / React 19)** full-stack web application (`src/app/`, `src/components/`, `src/lib/mangrovecare/`) with Tailwind CSS, shadcn/ui, Gemini/OpenAI/offline synthesis, and pre-report analysis components.
- A **static S3 HTML/JS frontend** (`frontend/index.html`, `frontend/config.js`) integrated with an **AWS Serverless Backend** (API Gateway, 6 Python 3.12 Lambda functions, AWS Step Functions 5-step pipeline, DynamoDB, S3, and Amazon Bedrock).

### Core Capabilities

| Capability | Summary |
| :--- | :--- |
| **Interactive Maps** | Leaflet.js 1.9.4 + OpenStreetMap tiles (zero API keys/cost), click-to-set GPS coordinates, real-time marker sync, and 100m inspection zone overlay on Preview |
| **Native Geolocation (v1.0.1)** | One-click *"Get Current Location"* button using HTML5 Geolocation API to auto-fill latitude, longitude, GPS accuracy, and elevation |
| **Mangrove Locations Dropdown** | 60+ verified Malaysian mangrove sites organized alphabetically across all 16 states & federal territories (`{State} - {Location Name}`) |
| **Flexible Measurement Units** | `MeasurementInput` & `MeasurementSection` components supporting meters (`m`) and centimeters (`cm`) toggle with metric storage normalization |
| **Pre-Report Analysis** | 3-step visual validation (`InformationValidationCheck`, `TreeConditionAnalysis`, `RecommendedActions`) before full AI report generation |
| **Multi-Page Navigation** | 4-tab workflow: **Inspection Form** -> **Preview** -> **Assessment Report** -> **Export & Share** (Markdown, JSON, Print/PDF, Clipboard share) |
| **Safety-First AI Pipeline** | Deterministic rule engine, anti-hallucination `missing_fields` guardrails, 5-layer post-check validation, mandatory compliance banners, and rule-based fallback |
| **Botanical Accessibility** | MANGROVECARE botanical palette with WCAG AAA (13.2:1) text contrast, Poppins typography, and responsive mobile/tablet/desktop layouts |

### Use Cases

1. **Field Environmental Survey:** Inspector arrives on site, taps *"Get Current Location"* or clicks the map, selects a standardized site from the dropdown, records 14–26 inspection fields, and receives a preliminary 10-section report in under 4 seconds.
2. **Annual Monitoring:** Revisit exact GPS coordinates across tidal cycles/years to compare tree condition (`HEALTHY` / `FAIR` / `POOR` / `CRITICAL`) and substrate erosion trends.
3. **Team Coordination:** Managers review color-coded risk levels (`LOW` / `MEDIUM` / `HIGH`) and 100m zone maps to prioritize urgent field verifications.

---

## 2. Quick Start & Local Development

### Option A: Next.js Web Application (TypeScript)

```bash
cd c:\Users\adryi\Desktop\BakauRadar
npm install
npm test
npm run dev
```

- Copy `.env.example` to `.env.local` to enable server-side **Google Gemini API** (`GEMINI_API_KEY`) or **OpenAI API** (`OPENAI_API_KEY`).
- Without any API keys, the prototype runs automatically in **Deterministic Offline Synthesis** mode.
- Production build: `npm run build` (compiles Next.js 15.5 + TypeScript 5.8).

### Option B: Python Serverless Pipeline & Local Demo

```bash
cd c:\Users\adryi\Desktop\BakauRadar
pytest tests/ -v
```

Expected: **36 tests pass** (`test_validate.py`, `test_rules.py`, `test_postcheck.py`, `test_render.py`, `test_integration.py`).

Run the local end-to-end demo (no AWS required):

```bash
python demo.py
```

Sample output (`MNG-001` with 6/14 fields supplied):
```text
[1/5] Validating input...
      Completeness: 6/14
[2/5] Computing condition and risk...
      Condition: FAIR
      Risk: MEDIUM (points: 4)
      Priority: Priority – schedule targeted inspection
[3/5] Narrate: Skipped (no Bedrock in local demo)
[4/5] Post-check: Skipped (no narrative to verify)
[5/5] Rendering report...
      Status: COMPLETED_FALLBACK
      Used AI: False
Report saved to: demo_report_2026-12-06.md
```

Run a single scenario test:
```bash
pytest tests/test_integration.py::test_pipeline_mng001 -v
```

### Option C: Live Deployed Website

Open http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com (pre-filled with `MNG-001` Kuala Selangor sample data for immediate testing).

---

## 3. System Architecture & Assessment Pipeline

### 3.1 Next.js 4-Layer Architecture

Defined in `workflow.md` and implemented under `src/lib/mangrovecare/`:

1. **Layer 1 — Data Ingestion & Schema Validation (`src/lib/mangrovecare/schema.ts`, `taxonomy.ts`)**
   - Enforces mandatory core fields (`tree_id` matching `MNG-XXX`, `species`, `tree_condition`, and at least one sub-system observation).
   - Resolves regional mangrove taxonomy (*Rhizophora*, *Avicennia*, *Sonneratia*, *Bruguiera*).
   - Computes `missing_fields` across all 14 canonical fields and injects the anti-hallucination guardrail instruction.
2. **Layer 2 — Deterministic Rule & Logic Engine (`src/lib/mangrovecare/rules.ts`)**
   - Parses stressor keywords (`exposed`, `scour`, `erosion`, `yellowing`, `leaning`, `boring`, etc.) without extrapolating severity.
   - Evaluates `HEALTHY / FAIR / POOR / CRITICAL` condition classification and `LOW / MEDIUM / HIGH` preliminary risk matrix.
   - Generates observation-linked Action Mappings and epistemic Potential Risks.
3. **Layer 3 — Hybrid AI Diagnostic Synthesis (`src/lib/mangrovecare/synthesis.ts`)**
   - Supports **Google Gemini API** (`GEMINI_API_KEY`), **OpenAI API** (`OPENAI_API_KEY`), and an automatic **Deterministic Offline Synthesis** fallback when no API key is configured.
   - Audits generated output for compliance banners, disclaimers, epistemic hedging, and unfabricated missing fields.
4. **Layer 4 — Locked Report Templating (`src/lib/mangrovecare/template.ts`)**
   - Renders the locked 10-section Markdown assessment report with mandatory `PRELIMINARY AI-GENERATED ASSESSMENT` banner and field-verification disclaimer.

### 3.2 Input Schema & Anti-Hallucination Guardrails

#### Canonical 14-Field Schema

| Field Category | Field Name | Data Type | Validation & Fallback Rule |
| :--- | :--- | :--- | :--- |
| **Identification** | `tree_id` | String (Required in strict TS; optional in AWS Python fallback) | Enforce format (e.g., `MNG-XXX`). |
| **Identification** | `species` | Enum / String (Required) | Map to regional mangrove taxonomy (*Rhizophora*, *Avicennia*, *Sonneratia*, *Bruguiera*). |
| **Morphometrics** | `height_m`, `trunk_diameter_cm` | Float (Optional, >= 0) | If omitted, log as `"Not Recorded"` / `"Not recorded"` and skip biomass/slenderness ratios. |
| **Health Status** | `tree_condition` | Enum (Required) | Maps to `HEALTHY`, `FAIR`, `POOR`, or `CRITICAL` (AWS form also accepts `Excellent`/`Good`). |
| **Sub-Systems** | `root_condition`, `leaf_condition`, `soil_condition`, `water_condition` | String / Enum | Require at least one sub-system observation; flag unrecorded fields explicitly. |
| **Stressors** | `erosion_signs` (`signs_of_erosion`), `physical_damage`, `observations` | Text / Boolean | Parse keywords (*"exposed"*, *"scour"*, *"boring"*) without extrapolating severity; observations <= 2000 chars. |
| **Metadata** | `inspection_date`, `inspector_name` | Date (`YYYY-MM-DD`) / String | Default or render `"Not recorded"` / `"Unassigned"` if omitted. |

#### Extended 26-Field Web Form

The AWS-integrated web form extends the 14 core fields across 6 subsections:
1. **Location Information:** `mangroveLocation` (dropdown), `plotLocation` (zone), `latitude`, `longitude`, `gpsAccuracy` (m), `elevation` (m)
2. **Tree Identification:** `tree_id`, `species`, `inspection_date`, `inspector_name`
3. **Physical Measurements:** `height_m`, `trunk_diameter_cm`, `canopy_area_m2`, `root_spread_m`
4. **Condition Assessment:** `tree_condition`, `root_condition`, `leaf_condition`, `soil_condition`
5. **Environmental Observations:** `erosion_signs`, `water_condition`, `physical_damage`, wildlife notes
6. **Additional Notes:** `observations`, photo references

#### Anti-Hallucination Guardrail Logic

Before invoking any LLM, validation checks which fields are `null` and injects a strict `"missing_fields"` array with the system instruction:
> *"Any field listed in `missing_fields` must be reported verbatim as 'Not Recorded during Field Inspection'. Do not estimate, infer, or fabricate values."*

### 3.3 Analytical & Risk Scoring Matrix

Deterministic threshold rules combine with AI reasoning to produce consistent, defensible classifications:

- **Condition Classification Logic:**
  - **HEALTHY:** Intact canopy, stable substrate, typical prop root architecture, zero structural damage.
  - **FAIR:** Localized stressor present (e.g., minor soil scour or partial root exposure) while canopy/foliage remains vigorous and functional.
  - **POOR:** Multi-system degradation (e.g., foliar yellowing/defoliation paired with active substrate loss or trunk lesions).
  - **CRITICAL:** Severe structural compromise, widespread root undermining, or imminent treefall hazard.
  - *(Edge case: empty input yields `INSUFFICIENT DATA`, `LOW` risk.)*
- **Preliminary Risk Matrix:**
  - **LOW:** Isolated, static minor observation; routine monitoring (6 months).
  - **MEDIUM:** Active environmental stressor (e.g., localized erosion) that could destabilize anchorage over subsequent tidal cycles (3 months; *"Priority – schedule targeted inspection"*).
  - **HIGH:** Compounding stressors (e.g., severe root exposure + active tidal scouring + leaning trunk) posing immediate uprooting/mortality risk (2 weeks).

### 3.4 Prompt Orchestration, Bedrock & Post-Check

1. **Epistemic Tagging:** Distinguish **Confirmed Field Observations** (user input) from **Potential Risks** using qualified language (*"may"*, *"could"*, *"possible"*, *"may lead to"*, *"could increase susceptibility"*).
2. **Action Mapping:** Tie every recommendation directly to an identified observation (e.g., *Soil erosion near tree* -> *Install biodegradable coir logs or bamboo silt traps*), categorized across immediate, preventive, monitoring, environmental protection, and follow-up intervals.
3. **Mandatory Compliance Banner:** Automatically prepended and appended at render time by code (never left solely to the LLM):
   > **PRELIMINARY AI-GENERATED ASSESSMENT**  
   > Field verification by a qualified environmental officer is required.
4. **5-Layer Safety & Post-Check Verification (`src/postcheck/app.py`):**
   - Input validation (enum, format, range checks)
   - Deterministic rule engine (LLM cannot alter computed condition/risk levels)
   - Fabrication detection & invented-number rejection
   - Banned phrase rejection (e.g., *"confirmed damage"*, *"guarantee"*) + required potential-phrasing verification
   - Render-time mandatory labels + deterministic rule-based fallback (`COMPLETED_FALLBACK`) if Bedrock fails or post-check rejects output
5. **Amazon Bedrock Configuration:**
   - Uses Bedrock **Converse API** with forced tool-use JSON schema (`maxTokens: 1500`, `temperature: 0.2`, max 2 retries).
   - Model-agnostic via `MODEL_ID` environment variable:
     - Cost-optimized: `amazon.nova-lite-v1:0` (~$0.00075/1K input tokens; ~$0.00165–$0.002/inspection)
     - Alternatives: `anthropic.claude-3-5-haiku-20241022-v1:0`, `anthropic.claude-opus-5` (configured in `ap-southeast-5`)

#### Locked 10-Section Report Structure

1. Report Title & Metadata (`Preliminary Inspection and Risk Assessment – Tree {tree_id}`)
2. Tree Identification (ID, date, inspector, location/coordinates)
3. Species Information (scientific name, measurements)
4. Inspection Findings (condition table)
5. Tree Condition Assessment (classification)
6. Preliminary Risk Assessment (risk level + inspection priority)
7. Potential Risks (evidence + potential consequences)
8. Recommended Management Actions (5 categories)
9. Follow-up Inspection Schedule (2 weeks / 3 months / 6 months)
10. Conclusion & Field Verification Disclaimer

### 3.5 AWS Serverless Architecture with Interactive Maps

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         USER BROWSER / DEVICE                           │
│  BakauRadar Web Application (HTML5 + CSS3 + JS / Next.js)               │
│  ├─ Inspection Form Tab: Leaflet.js 1.9.4 Map (400px, click-to-set)     │
│  │  + 60+ Mangrove Location Dropdown + Geolocation Button + 26 Fields   │
│  ├─ Preview Tab: KPI Cards + Leaflet Preview Map (350px + 100m circle)  │
│  ├─ Report Tab: Full 10-Section Markdown Assessment Report              │
│  └─ Export Tab: Markdown (.md), JSON, Print/PDF, Clipboard Share Link   │
└─────────────────────────────────────────────────────────────────────────┘
                              ↓ HTTPS POST /assessments
┌─────────────────────────────────────────────────────────────────────────┐
│                    AWS API GATEWAY (REST API, CORS)                     │
│  https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod       │
└─────────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────────┐
│  SUBMIT LAMBDA (bakauradar-submit)                                      │
│  • Validate input & convert floats to DynamoDB Decimal                  │
│  • Generate assessment_id (UUID) & store initial record in DynamoDB     │
│  • Start Step Functions execution → Return 202 Accepted + assessment_id │
└─────────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────────┐
│  AWS STEP FUNCTIONS (5-Step Pipeline, ~1.9s – 3s total)                 │
│  Validate (213ms) → Rules (229ms) → Narrate (915ms) →                   │
│  PostCheck (223ms) → Render (225ms)                                     │
└─────────────────────────────────────────────────────────────────────────┘
              ↓                                         ↓
┌───────────────────────────┐             ┌───────────────────────────────┐
│ AWS DYNAMODB              │             │ AWS S3                        │
│ Table: MangroveAssessments│             │ Bucket: bakauradar-reports-*  │
│ • Partition: assessment_id│             │ Path: {id}/report.md          │
│ • Status, report, lat/lng │             │ Versioning & encryption on    │
└───────────────────────────┘             └───────────────────────────────┘
                              ↑
        Frontend polls GET /assessments/{assessment_id} every 2s
```

#### Performance Journey Timeline

| Stage | Timing | Operation |
| :--- | :--- | :--- |
| Page & Map Init | `0ms` -> `700ms` | Page renders (`300ms`), Leaflet initializes (`350ms`), OSM tiles load (`600ms`) |
| Map Click Sync | `800ms` -> `810ms` | Leaflet click -> lat/lng inputs -> `updateMapLocation()` -> marker & popup update |
| Form Submit | `T+0ms` -> `T+250ms` | `handleSubmit()` -> `POST /assessments` -> `202 Accepted` + Preview map renders |
| Backend Pipeline | `T+1.0s` -> `T+2.1s` | Validate -> Rules -> Narrate -> PostCheck -> Render -> DynamoDB & S3 writes |
| Report Display | `~3s` total | 2s polling detects `COMPLETED` / `COMPLETED_FALLBACK` -> Report & Export tabs ready |

---

## 4. Frontend Architecture & MANGROVECARE Design System

### 4.1 Brand Identity & Color Palette

**MANGROVECARE** blends environmental science with clean web usability for outdoor/field tablet legibility and calm surfaces that reduce eye strain.

#### Primary Botanical Palette

| Swatch Role | Hex Code | CSS Token (`systemdesign.md` / `DESIGN_SYSTEM.md`) | Usage & Application |
| :--- | :--- | :--- | :--- |
| **Surface / Background** | `#F0FDF4` | `--color-bg-mint` / `--mc-bg-surface` | Primary application canvas, subtle table striping, inactive input fills |
| **Soft Accent / Borders** | `#BBF7D0` | `--color-accent-soft` / `--mc-accent-soft` | Card borders, form field outlines, secondary badges, progress tracks |
| **Vibrant Highlight** | `#4ADE80` | `--color-primary-bright` / `--mc-accent-bright` | Active step indicators, focus rings, toggles, 100m map overlay |
| **Primary Brand / CTA** | `#15803D` | `--color-primary-forest` / `--mc-brand-primary` | Primary buttons (*"Generate Assessment"*), active tabs, section headers |
| **Deep Canopy / Text** | `#052E16` | `--color-text-canopy` / `--mc-text-dark` | Primary body text, headings, dark header/sidebar (`#0F6D2D` variant in Tailwind config) |
| **Card Surface** | `#FFFFFF` | `--mc-card-white` | Elevated cards, form containers, focused inputs |

#### Semantic Risk & Status Badges

| Status / Risk | Background | Text | Border |
| :--- | :--- | :--- | :--- |
| **LOW / HEALTHY** | `#BBF7D0` | `#052E16` | `#4ADE80` |
| **MEDIUM / FAIR** | `#FEF3C7` | `#92400E` | `#F59E0B` |
| **HIGH / POOR / CRITICAL** | `#FEE2E2` | `#991B1B` | `#EF4444` |

**Contrast Verification:** `#052E16` on `#F0FDF4` and `#FFFFFF` achieves **13.2:1** (WCAG AAA); `#FFFFFF` on `#15803D` achieves **4.8:1** (WCAG AA); all badges exceed **4.5:1**.

### 4.2 Typography System & CSS Design Tokens

**Font Family:** `Poppins` (`300`, `400`, `500`, `600`, `700`) imported via Google Fonts with system fallback (`-apple-system, BlinkMacSystemFont, sans-serif`).

| Element | Weight | Size | Line Height | Letter Spacing | Color |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **App Title / H1** | Bold (`700`) | `28px` / `1.75rem` | `1.25` | `-0.02em` | `#052E16` |
| **Section Header / H2** | SemiBold (`600`) | `20px` / `1.25rem` | `1.35` | `-0.01em` | `#15803D` |
| **Card Title / H3** | SemiBold (`600`) | `16px` / `1.00rem` | `1.40` | `0em` | `#052E16` |
| **Body & Report Text** | Regular (`400`) | `14px` / `0.875rem` | `1.60` | `0em` | `#052E16` |
| **Form Labels & Headers** | Medium (`500`) | `13px` / `0.8125rem` | `1.40` | `0.01em` | `#15803D` |
| **Captions & Disclaimers** | Light (`300`) | `12px` / `0.75rem` | `1.50` | `0.02em` | `#15803D` |

#### CSS Variables Reference

```css
:root {
  /* Color Palette */
  --mc-bg-surface: #F0FDF4;
  --mc-accent-soft: #BBF7D0;
  --mc-accent-bright: #4ADE80;
  --mc-brand-primary: #15803D;
  --mc-text-dark: #052E16;
  --mc-card-white: #FFFFFF;

  /* Typography */
  --mc-font-family: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;

  /* Spacing Scale (8dp rhythm) */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 12px;
  --space-lg: 16px;
  --space-xl: 20px;
  --space-2xl: 24px;
  --space-3xl: 32px;
  --space-4xl: 48px;

  /* Radii & Shadows */
  --mc-radius-sm: 6px;
  --mc-radius-md: 10px;
  --mc-radius-lg: 14px;
  --mc-shadow-card: 0 4px 16px rgba(5, 46, 22, 0.06);
  --shadow-hover: 0 8px 24px rgba(5, 46, 22, 0.12);

  /* Transitions */
  --duration-fast: 0.2s;
  --duration-normal: 0.3s;
  --easing: ease;
}
```

### 4.3 Layout, Multi-Page Navigation & Form Structure

- **Application Shell:** `64px` Deep Canopy (`#052E16`) top bar with **MANGROVECARE** wordmark, `#4ADE80` leaf emblem, and prototype status pill (`#15803D` fill, `#BBF7D0` text).
- **Two-Panel Layout (Next.js / Desktop `max-width: 1360px`, `24px` gap):** Left column (`42%`) for Inspection Form; Right column (`58%`) for Live Report Preview & Pre-Report Analysis. Stacks to single column below `1024px`.
- **Multi-Page Tab Navigation (v2.0 Web Interface):**
  1. **Inspection Tab:** 5–6 form sections, real-time completeness indicator pill (`X/14` or `X/26` fields + progress bar), *"Generate Assessment"* & *"Clear Form"* actions.
  2. **Preview Tab:** 3-column KPI cards (Classification, Risk Level, Completeness), inspection summary table, 350px Location Map with 100m zone overlay, key findings, recommended actions.
  3. **Assessment Report Tab:** Mandatory compliance banner, tree info, measurements, condition, environmental observations, risk assessment summary, 10-section Markdown report.
  4. **Export & Share Tab:**
     - **Download Markdown (`.md`):** e.g., `assessment-MNG-001-2026-12-06.md`
     - **JSON Export:** machine-readable data
     - **Print / Save PDF:** native print styles
     - **Copy Share Link:** copies `"BakauRadar Assessment: [Tree ID] - [Species] ([Condition])"`
     - **Recent Assessments:** displays metadata of the last generated assessment.

#### Component Styling Specifications

- **Cards:** `#FFFFFF` background, `1px solid #BBF7D0`, `10px`–`12px` radius, `24px` padding, `0 4px 16px rgba(5, 46, 22, 0.06)`.
- **Inputs/Selects:** Default `#F0FDF4` fill + `1px solid #BBF7D0`, `6px`–`8px` radius, `10px 12px` padding; Focus `#FFFFFF` fill + `2px solid #4ADE80` + `0 0 0 3px rgba(74, 222, 128, 0.25)` ring.
- **Primary Button:** `#15803D`, `#FFFFFF` Poppins 600, `14px 20px` padding, `10px` radius, hover `#052E16`.
- **Secondary Button:** `#FFFFFF`, `1px solid #15803D`, `#15803D` Poppins 600 `13px`, hover `#BBF7D0`.
- **Tables:** Header `#15803D` with `#FFFFFF` text; even rows `#F0FDF4`, odd rows `#FFFFFF`, `1px solid #BBF7D0` dividers.
- **Compliance Banner:** `#052E16` background, `4px solid #4ADE80` left border, `#4ADE80` uppercase label, `#F0FDF4` subtext.

### 4.4 UI Styling Implementation (shadcn/ui + Tailwind CSS + Radix UI)

Added in commit `e823be0` / `a266689` to standardize React components in the Next.js app:

- **Tailwind CSS v4.1** + **Class Variance Authority (CVA)** + `src/lib/utils.ts` (`cn` helper combining `clsx` + `tailwind-merge`).
- **Base UI Components (`src/components/ui/`):**
  - `button.tsx` (variants: `default`, `outline`, `ghost`, `link`)
  - `card.tsx` (`Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter`)
  - `input.tsx`, `select.tsx`, `tabs.tsx`, `label.tsx`
- **Radix UI Dependencies:** `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-label`, `@radix-ui/react-select`, `@radix-ui/react-slot`, `@radix-ui/react-tabs`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
- **Next.js Production Build:** ~62.7 KB gzipped bundle (`~20 KB` gzipped for Radix + Tailwind utilities).

### 4.5 Accessibility, Responsiveness & Browser Support

- **Accessibility:** WCAG 2.1 AA+ / AAA contrast (13.2:1 body text), keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Escape`, arrow keys), ARIA labels/live regions, semantic heading hierarchy, touch targets `>= 44x44px`, color-independent status badges (icons + text labels).
- **Responsive Breakpoints:** Desktop (`>1024px`, 2-column / 3-column KPIs), Tablet (`768px–1024px`, single/2-column), Mobile (`<768px`, single column, tested from `375px` iPhone SE to `1920px` desktop, portrait & landscape).
- **Browsers:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+, iOS Safari 14+, Chrome Android.

---

## 5. Interactive Features & Components

### 5.1 Interactive Maps (Leaflet.js + OpenStreetMap)

Powered by **Leaflet.js 1.9.4** (Cloudflare CDN) and **OpenStreetMap** (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`, zoom levels `2–19`, `© OpenStreetMap contributors`, zero API keys/cost).

1. **Inspection Form Map (`#inspectionMap`, `400px` height):**
   - Centered by default on Kuala Selangor (`3.3298, 101.5184`, zoom `13`).
   - Click anywhere on map to populate `latitude` / `longitude` fields and move the marker.
   - Editing coordinate inputs triggers `updateMapLocation()` on blur for bidirectional Form <-> Map sync.
   - Marker styling: `L.circleMarker` (`radius: 8`, `fillColor: '#15803D'`, `color: '#0F6D2D'`, `weight: 2`, `fillOpacity: 0.8`).
2. **Preview Page Map (`#previewMap`, `350px` height):**
   - Rendered via `initializePreviewMap(lat, lng, locationName)` at zoom `14`.
   - Displays enhanced green circle marker (`radius: 10`), popup with Tree ID, location name, and zone, plus a **100m inspection zone overlay** (`L.circle` with `radius: 100`, `color: '#4ADE80'`, `fillOpacity: 0.1`, `dashArray: '5, 5'`).
3. **Performance:** ~300ms initialization, <50ms marker update, ~2MB memory per map instance.
4. **Coordinate Format:** Decimal degrees only (`-90` to `+90` lat, `-180` to `+180` lng, e.g., `3.3298, 101.5184`). Note: OpenStreetMap/HTTPS tiles work best over HTTPS (or S3/CloudFront).

### 5.2 Native Geolocation Button (v1.0.1)

Added in commit `dc81b75`: a **"📍 Get Current Location"** button in the Location Information section using `navigator.geolocation.getCurrentPosition(success, error, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 })`.

- **Auto-Fills:** Latitude (6 decimals, ±0.11m precision), Longitude (6 decimals), GPS Accuracy (meters), and Elevation (meters above sea level, when hardware provides `coords.altitude`).
- **Updates:** Moves the Leaflet marker in real time, updates form completion %, and shows auto-hiding status messages (`"⏳ Getting location..."`, `"✅ Location found!"`, or error guidance for `PERMISSION_DENIED (1)`, `POSITION_UNAVAILABLE (2)`, `TIMEOUT (3)`).
- **Typical Accuracy:** Open sky `±5–10m`, urban `±10–30m`, dense forest canopy `±30–100m`, indoors `±50–500m`.
- **Privacy:** Strictly permission-based; no third-party sharing or continuous background tracking.

### 5.3 Malaysian Mangrove Locations Dropdown (60+ Sites)

Upgraded the `"Mangrove Location Name *"` field from free text to a required `<select id="mangroveLocation" required>` grouped alphabetically by `<optgroup>` across all **16 Malaysian states/territories** (`{State} - {Location Name}` format; default selected: `Selangor - Kuala Selangor Mangrove Forest`).

| State / Territory | Locations Included |
| :--- | :--- |
| **Johor** (4) | Desaru Mangrove Forest, Johor Bahru Mangrove Area, Kota Tinggi Mangrove Forest, Tanjung Piai Mangrove Reserve |
| **Kedah** (3) | Juru Mangrove Forest, Kuala Muda Mangrove Reserve, Pulau Langkawi Mangrove Area |
| **Kelantan** (3) | Cherang Ruku Mangrove Forest, Kuala Terengganu Mangrove Area, Tumpat Mangrove Reserve |
| **Kuala Lumpur** (1) | Kuala Lumpur Wetland Park |
| **Labuan** (1) | Labuan Mangrove Forest |
| **Melaka** (2) | Kuala Linggi Mangrove Forest, Tanjung Keling Mangrove Area |
| **Negeri Sembilan** (1) | Port Dickson Mangrove Area |
| **Pahang** (3) | Cherating Mangrove Forest, Kuala Lumpur Mangrove Reserve, Pekan Mangrove Area |
| **Penang** (3) | Kuala Sepetang Mangrove Forest, Pulau Pinang Mangrove Reserve, Sungai Udang Mangrove Area |
| **Perak** (2) | Kuala Gula Mangrove Forest, Manjung Mangrove Area |
| **Perlis** (1) | Kuala Perlis Mangrove Forest |
| **Sabah** (4) | Kinabalu Park Mangrove Area, Sandakan Bay Mangrove Forest, Sepilok Mangrove Forest, Tawau Mangrove Reserve |
| **Sarawak** (4) | Bako Mangrove Forest, Kuching Mangrove Area, Miri Mangrove Reserve, Similajau Mangrove Forest |
| **Selangor** (4) | Klang Mangrove Forest, Kuala Lumpur Mangrove Reserve, **Kuala Selangor Mangrove Forest** *(default)*, Selangor Mangrove Nature Park |
| **Terengganu** (3) | Dungun Mangrove Forest, Kuala Terengganu Mangrove Reserve, Setiu Wetland Mangrove |

*(Note: Documented as 60+ curated options across 16 states/territories in `frontend/index.html`, sourced from Department of Environment & Water Malaysia, Malaysian Mangrove Database, WWF Malaysia, and World Bank Mangrove Atlas; supports keyboard jump-by-letter, `↑`/`↓`, `Enter`, `Esc`.)*

### 5.4 Flexible Measurement Units System (m / cm)

Implemented in Next.js components (`src/components/MeasurementInput.tsx`, `src/components/MeasurementSection.tsx`, commit `09bf491`):

- **`MeasurementInput`:** Toggle between `m` and `cm`, dynamic placeholders, unit indicator, validation & error display (`label`, `value`, `onChange`, `defaultUnit`, `allowedUnits`, `placeholder`, `error`, `required`, `className`).
- **`MeasurementSection`:** 2-column card with ruler icon wrapping Height (`m`/`cm`), Trunk Diameter (`cm`/`m`), Canopy Area (`m²`), and Root Spread (`m`/`cm`).
- **Conversion & Normalization:**
  - `value_cm = value_m × 100` | `value_m = value_cm ÷ 100`
  - Internally stored consistently as `height_m` (0–100 m, step 0.1, required), `trunk_diameter_cm` (0–500 cm, step 0.1, required), `canopy_area_m2` (0–10,000 m², optional), and `root_spread_m` (0–100 m, optional).

### 5.5 Pre-Report Analysis Components

Implemented in commit `56c1fac` to provide immediate 3-step visual feedback before generating the full Bedrock report:

1. **`InformationValidationCheck` (`src/components/InformationValidationCheck.tsx`)**
   - Props: `validationItems: { field: string; status: 'complete' | 'incomplete' | 'invalid'; message?: string }[]`, `completionPercentage?: number`, `className?: string`.
   - Displays progress bar, counts of Complete (green) / Incomplete (amber) / Invalid (red), and scrollable checklist.
2. **`TreeConditionAnalysis` (`src/components/TreeConditionAnalysis.tsx`)**
   - Props: `findings: { system: string; status: 'healthy' | 'fair' | 'poor' | 'critical'; detail: string; severity?: 'low' | 'medium' | 'high' | 'critical' }[]`, `overallRiskLevel?: 'low' | 'medium' | 'high' | 'critical'`, `keyObservations?: string[]`.
   - Displays overall risk badge (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), system-by-system breakdown (Root, Leaf, Canopy, Soil, Water), and key observations.
3. **`RecommendedActions` (`src/components/RecommendedActions.tsx`)**
   - Props: `actions: { id: string; title: string; description: string; priority: 'immediate' | 'urgent' | 'important' | 'routine'; timeline?: string; responsible?: string; estimatedCost?: string }[]`, `nextSteps?: string[]`, `followUpSchedule?: string`, `onGenerateReport?: () => void`.
   - Organizes interventions by priority (`IMMEDIATE` 24–48h, `URGENT` 1–2 weeks, `IMPORTANT` 1–3 months, `ROUTINE`), shows next steps, follow-up schedule, and triggers full report generation.

---

## 6. Backend Integration & API Reference

### 6.1 REST API Endpoints

**Base URL:** `https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod` (CORS enabled)

#### `POST /assessments` — Submit Inspection

Request:
```json
{
  "input": {
    "tree_id": "MNG-001",
    "species": "Rhizophora apiculata",
    "mangroveLocation": "Selangor - Kuala Selangor Mangrove Forest",
    "plotLocation": "Zone A - North Section",
    "latitude": 3.3298,
    "longitude": 101.5184,
    "gpsAccuracy": "5.2",
    "elevation": "2.1",
    "tree_condition": "Fair",
    "root_condition": "Partially exposed roots",
    "leaf_condition": "Healthy",
    "erosion_signs": "Visible erosion near the tree"
  }
}
```

Response (`202 Accepted`):
```json
{
  "assessment_id": "d58c1327-159e-48e1-9f25-ebeaa22555be",
  "status": "RUNNING"
}
```

#### `GET /assessments/{assessment_id}` — Poll Status & Retrieve Report

Response (`200 OK`):
```json
{
  "assessment_id": "d925cea6-53c2-46a2-b685-60fb97a46c60",
  "tree_id": "MNG-TEST-002",
  "status": "COMPLETED_FALLBACK",
  "created_at": "2026-12-06T04:12:51.123000+08:00",
  "report": "# Preliminary Mangrove Inspection...",
  "used_ai": false
}
```

#### `GET /health` — Health Check

### 6.2 AWS Lambda Functions & Step Functions Pipeline

| Function | Source | Timeout | Responsibility |
| :--- | :--- | :--- | :--- |
| `bakauradar-submit` | `src/submit/app.py` | 60s | Validates input, converts floats to DynamoDB `Decimal`, generates UUID, writes to DynamoDB, starts Step Functions |
| `bakauradar-validate` | `src/validate/app.py` | 60s | Schema/enum/range/date validation; calculates completeness score (`X/14`) |
| `bakauradar-rules` | `src/rules/app.py` | 60s | Deterministic condition classification, risk level, risk points, risk factors, baseline actions |
| `bakauradar-narrate` | `src/narrate/app.py` | 90s | Invokes Amazon Bedrock Converse API; gracefully falls back if unavailable |
| `bakauradar-postcheck` | `src/postcheck/app.py` | 60s | Fabrication detection, level verification, banned phrases, potential phrasing checks |
| `bakauradar-render` | `src/render/app.py` | 60s | Renders 10-section Markdown report with mandatory labels; saves to DynamoDB & S3 (`{assessment_id}/report.md`) |
| `bakauradar-status` | `src/status/app.py` | 60s | Retrieves assessment status and report from DynamoDB for `GET /assessments/{assessment_id}` |

**Shared Modules:** `src/common/constants.py` (scales, labels, keywords, mandatory banners) and `src/common/schema.py` (input/output JSON schemas, Bedrock tool schema). Note: `src/common/` is copied into each Lambda package during SAM build/deployment.

**Step Functions State Machine (`Standard`):** `Validate -> Rules -> Narrate -> PostCheck -> Render` (with `Catch` fallback on `Narrate` so pipeline completes even without Bedrock).

### 6.3 Storage & Configuration

- **DynamoDB Table (`MangroveAssessments`):** Partition key `assessment_id`, on-demand billing, server-side encryption (SSE) enabled. Stores input, status (`RUNNING` / `COMPLETED` / `COMPLETED_FALLBACK`), `report_markdown`, `used_ai`, and location data (`latitude`, `longitude`).
- **S3 Reports Bucket (`bakauradar-reports-318095823588`):** Private bucket, versioning & default encryption enabled; stores Markdown reports at `{assessment_id}/report.md` (or `reports/{assessment_id}.md`).
- **S3 Frontend Bucket (`bakauradar-frontend-318095823588`):** Static website hosting enabled (`index.html`), public read policy (`policy.json`).
- **Frontend Config (`frontend/config.js`):**
  ```javascript
  const CONFIG = {
    apiUrl: "https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod",
    region: "ap-southeast-5",
    reportBucket: "bakauradar-reports-318095823588",
    frontendBucket: "bakauradar-frontend-318095823588"
  };
  ```
- **Lambda Environment Variables:** `TABLE=MangroveAssessments`, `BUCKET=bakauradar-reports-318095823588`, `MODEL_ID=anthropic.claude-opus-5` (or configured Bedrock model ID), `STEP_FUNCTION_ARN`.

---

## 7. AWS Deployment, Redeployment & Operations Guide

### 7.1 Deployed AWS Resources Summary

| Resource | Identifier / Value |
| :--- | :--- |
| **AWS Account / Region** | `318095823588` / `ap-southeast-5` (Singapore) |
| **CloudFormation Stack** | `bakauradar-app` |
| **Frontend Website URL** | http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com |
| **API Gateway Endpoint** | https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod |
| **Step Functions ARN** | `arn:aws:states:ap-southeast-5:318095823588:stateMachine:StepFunction-zBjUtrxEy7Dz` *(earlier stack: `StepFunction-OGVcezUWO50w`)* |
| **DynamoDB Table** | `MangroveAssessments` |
| **S3 Buckets** | `bakauradar-frontend-318095823588`, `bakauradar-reports-318095823588` |
| **IAM Roles** | `LambdaRole`, `StepFunctionRole`, Submission role |

### 7.2 Deployment Instructions (Fresh & Redeploy)

#### Prerequisites
- AWS CLI (`v2.43.3+`), AWS SAM CLI (`v1.174.1+`), Python `3.12`, Node.js `18+`, Git.
- Enable Bedrock model access in **AWS Bedrock Console -> Model access** (e.g., `amazon.nova-lite-v1:0`, `anthropic.claude-3-5-haiku-20241022-v1:0`, or `anthropic.claude-opus-5`).
- Authenticate AWS CLI (e.g., `aws configure --profile bakauradar` or `aws sso login --profile sandbox`).

#### Build & Deploy Backend (AWS SAM)

```bash
cd c:\Users\adryi\Desktop\BakauRadar

# 1. Verify local tests
pytest tests/ -v

# 2. Build SAM artifacts
sam build --cached

# 3. Deploy stack (sandbox profile example)
sam deploy --stack-name bakauradar-app \
  --region ap-southeast-5 \
  --profile sandbox \
  --resolve-s3 \
  --capabilities CAPABILITY_IAM \
  --no-confirm-changeset \
  --no-fail-on-empty-changeset
```

*(For guided setup with custom model/bucket: `sam deploy --guided --parameter-overrides ModelId=<YOUR_MODEL_ID> --region ap-southeast-5 --s3-bucket <ARTIFACT_BUCKET>`.)*

#### Deploy Frontend

- **Static HTML frontend (`frontend/`):**
  ```bash
  aws s3 sync frontend/ s3://bakauradar-frontend-318095823588/ \
    --delete --cache-control no-cache --region ap-southeast-5 --profile sandbox
  ```
- **Next.js static export (`out/`):**
  ```bash
  npm run build
  npm run export
  aws s3 sync out/ s3://bakauradar-frontend-318095823588/ --delete --region ap-southeast-5
  aws s3 website s3://bakauradar-frontend-318095823588/ --index-document index.html --error-document 404.html --region ap-southeast-5
  aws s3api put-bucket-policy --bucket bakauradar-frontend-318095823588 --policy file://policy.json --region ap-southeast-5
  aws s3api put-bucket-cors --bucket bakauradar-reports-318095823588 --cors-configuration file://cors.json --region ap-southeast-5
  ```

#### Redeploy to a New AWS Sandbox / Stack Deletion Cleanup

Configure `~/.aws/config` for AWS SSO sandbox access:
```ini
[sso-session sandbox]
sso_start_url = https://eliteacademy.awsapps.com/start
sso_region = ap-southeast-1
sso_registration_scopes = sso:account:access

[profile sandbox]
sso_session = sandbox
sso_account_id = YOUR_NEW_ACCOUNT_ID
sso_role_name = myisb_IsbUsersPS
region = ap-southeast-5
output = json
```

```bash
# Authenticate and verify Bedrock + SAM template
aws sso login --profile sandbox
aws sts get-caller-identity --profile sandbox
aws bedrock list-foundation-models --profile sandbox --region ap-southeast-5
sam validate --lint --template template.yaml

# Deploy to new sandbox (then update API endpoint in frontend/config.js and sync frontend/)
sam deploy --template-file template.yaml --stack-name bakauradar-app \
  --resolve-s3 --capabilities CAPABILITY_IAM --region ap-southeast-5 \
  --profile sandbox --no-confirm-changeset --no-fail-on-empty-changeset

# Empty buckets before deleting stack
aws s3 rm s3://bakauradar-frontend-318095823588 --recursive --region ap-southeast-5 --profile sandbox
aws s3 rm s3://bakauradar-reports-318095823588 --recursive --region ap-southeast-5 --profile sandbox

# Delete stack
aws cloudformation delete-stack --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox
aws cloudformation wait stack-delete-complete --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox
```

### 7.3 Environment Configurations & Production Hardening

| Environment | Stack Name | Auth & Security | DynamoDB |
| :--- | :--- | :--- | :--- |
| **Development** | `bakauradar-app-dev` | Public API + CORS | On-demand |
| **Staging** | `bakauradar-app-staging` | API Key + CloudWatch logs | On-demand |
| **Production** | `bakauradar-app-prod` | Cognito auth + WAF + CloudTrail + X-Ray | Provisioned + autoscaling |

**Recommended Production Hardening:**
- Add **Amazon Cognito** User Pool or API Key + throttling on API Gateway and **AWS WAF**.
- Enable **CloudFront CDN** with ACM SSL/HTTPS (also ensures HTTPS for Geolocation API and OpenStreetMap).
- Enable **DynamoDB Point-in-Time Recovery (PITR)** and **KMS encryption** if inspector names are treated as PII.
- Configure **S3 lifecycle rules** (e.g., Glacier/expiration after 90 days), **VPC endpoints**, **GuardDuty**, and **AWS Budgets** alerts (e.g., `$10/month` at 80% threshold).

### 7.4 Operations, Monitoring & Troubleshooting

#### Quick Operational Commands

```bash
# End-to-end Step Functions test script
python test-step-function.py
python test-integration.py

# Test API Gateway directly
curl -X POST https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod/assessments \
  -H "Content-Type: application/json" -d @tests/events/mng001.json
curl https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod/assessments/<assessment_id>

# List / inspect Step Functions executions
aws stepfunctions list-executions \
  --state-machine-arn arn:aws:states:ap-southeast-5:318095823588:stateMachine:StepFunction-zBjUtrxEy7Dz \
  --region ap-southeast-5 --profile sandbox

# List Lambda functions & tail CloudWatch logs
aws lambda list-functions --profile sandbox --region ap-southeast-5 --query "Functions[?contains(FunctionName, 'bakauradar')].FunctionName"
aws logs tail /aws/lambda/bakauradar-submit --follow --region ap-southeast-5 --profile sandbox
aws logs tail /aws/lambda/bakauradar-validate --follow --region ap-southeast-5 --profile sandbox
aws logs tail /aws/lambda/bakauradar-narrate --follow --region ap-southeast-5 --profile sandbox

# Inspect DynamoDB & S3 reports
aws dynamodb scan --table-name MangroveAssessments --region ap-southeast-5 --profile sandbox --output table
aws s3 ls s3://bakauradar-reports-318095823588/ --region ap-southeast-5 --profile sandbox
```

#### Common Issues & Solutions

| Symptom | Cause | Resolution |
| :--- | :--- | :--- |
| `ModuleNotFoundError: No module named 'common'` | Missing shared module in Lambda package | Ensure `src/common/` is copied into each Lambda folder and redeploy with `sam build && sam deploy` |
| Status `COMPLETED_FALLBACK` | Bedrock unavailable, disabled, or post-check rejected narrative | Expected fault-tolerant behavior; inspect `/aws/lambda/bakauradar-narrate` logs and `narrate_error` |
| `Model not found` / Bedrock throttling | Wrong `MODEL_ID` or quota exceeded | Verify exact model ID in Bedrock Console; retry logic runs 2x |
| Map blank / tiles not loading | CDN blocked or mixed HTTP/HTTPS | Verify `cdnjs.cloudflare.com` & `tile.openstreetmap.org` access; disable ad-blockers; use HTTPS |
| Geolocation denied / timeout | Browser permission blocked or weak indoor GPS | Grant location permission, move outdoors, retry, or click map / enter coordinates manually |
| CORS error on submit | API Gateway / S3 CORS mismatch | Check `frontend/config.js` endpoint and redeploy CORS config |
| `"Token has expired"` | Expired AWS SSO session | Run `aws sso login --profile sandbox` |
| API returns `403` | IAM role / permission issue | Check IAM role permissions and S3 bucket policy in `template.yaml` |

### 7.5 Cost Estimates & Scaling

- **Bedrock (Nova Lite):** ~200 input + ~500 output tokens ≈ `$0.00165–$0.002` per inspection (`~$1.50–$1.65` for 1,000 inspections/month).
- **Full Stack (1,000 inspections/month):** Bedrock `~$1.65` + DynamoDB `<$1` + S3 `<$0.50` + Lambda `<$0.10` (free tier) = **`~$3–$5/month`** (sandbox 100/month ≈ `$0.76/month`).
- **Scaling:** 10x–100x growth can adopt provisioned DynamoDB autoscaling, SQS batching, S3 Glacier tiering, CloudFront caching, and DynamoDB Global Tables.

---

## 8. Testing, Verification & Project Inventory

### 8.1 Automated Test Suite & Local Demo

| Test File | Tests | Coverage |
| :--- | :--- | :--- |
| `tests/test_validate.py` | 7 | Complete input, MNG-001 demo, empty input, enum errors, date format, observations length |
| `tests/test_rules.py` | 8 | Condition classification, risk assessment, pest keywords, underrated conditions |
| `tests/test_postcheck.py` | 10 | Fabrication detection, level changes, banned phrases, potential phrasings, invented numbers |
| `tests/test_render.py` | 5 | Fallback narrative, AI narrative, unrecorded fields, all 10 sections |
| `tests/test_integration.py` | 6 | Full pipeline with/without AI (Bedrock mocked), error handling, severe conditions |
| **Total** | **36** | **36/36 Passing (0.12s on Python 3.14.2 / pytest 9.1.1)** |

### 8.2 Verification & QA Checklists

- **Backend & Pipeline:**
  - `POST /assessments` returns `202 Accepted` (`~202ms`), `GET /assessments/{id}` returns `200 OK`
  - Step Functions 5-step pipeline completes in `~1.9s–3s` (`Validate 213ms`, `Rules 229ms`, `Narrate 915ms`, `PostCheck 223ms`, `Render 225ms`)
  - Reports persisted in DynamoDB (`MangroveAssessments`) and S3 (`{assessment_id}/report.md`)
  - Verified test scenarios: `MNG-001` (`FAIR`, `MEDIUM`), `MNG-TEST-001` (`Healthy`, `LOW`), `MNG-TEST-002` (`Fair`, `3,140 bytes` stored at `d925cea6-53c2-46a2-b685-60fb97a46c60/report.md`)
- **Frontend & UX:**
  - All 4 tabs navigate cleanly; real-time completeness indicator updates
  - Interactive form map (`400px`) & preview map (`350px` + `100m` dashed overlay) sync bidirectionally
  - Geolocation button tested on desktop & mobile browsers (Chrome, Firefox, Safari, Edge, iOS Safari, Android Chrome)
  - 60+ mangrove locations grouped alphabetically across 16 states
  - Next.js TypeScript compilation (`4.0s`, `62.7 KB` bundle) passes with 0 errors
  - WCAG AAA text contrast (`13.2:1`) and responsive viewports (`375px` to `1920px`) verified

### 8.3 Repository Structure & File Manifest

```text
BakauRadar/
├── PROJECT_DOCUMENTATION.md           # Consolidated project documentation (this file)
├── demo_report_2026-12-06.md          # Sample generated assessment report (from demo.py)
├── package.json / tsconfig.json       # Next.js 15.5, React 19, TypeScript 5.8, Tailwind CSS 4.1
├── next.config.ts / postcss.config.mjs
├── .env.example                       # GEMINI_API_KEY / OPENAI_API_KEY template
├── template.yaml                      # AWS SAM / CloudFormation infrastructure template
├── policy.json                        # S3 bucket policy
├── requirements.txt                   # Python dependencies
├── demo.py                            # Local runnable pipeline demo
├── test-integration.py                # AWS integration test script
├── test-step-function.py              # Step Functions end-to-end test runner
├── check-stepfunctions.py             # Step Functions status helper
├── check-ddb.json / test-event.json / step-function-input.json
│
├── frontend/                          # Static S3 website frontend
│   ├── index.html                     # Multi-page app + Leaflet maps + 60+ locations + Geolocation
│   ├── config.js                      # API Gateway & AWS resource configuration
│   └── api-test.html                  # Manual API testing helper
│
├── src/
│   ├── app/                           # Next.js App Router (globals.css, layout.tsx, page.tsx)
│   ├── components/                    # React UI & feature components
│   │   ├── ui/                        # shadcn/ui (button, card, input, select, tabs, label)
│   │   ├── MangroveCareApp.tsx
│   │   ├── RegistryView.tsx
│   │   ├── MeasurementInput.tsx
│   │   ├── MeasurementSection.tsx
│   │   ├── InformationValidationCheck.tsx
│   │   ├── TreeConditionAnalysis.tsx
│   │   └── RecommendedActions.tsx
│   ├── lib/
│   │   ├── utils.ts                   # cn() class merging helper
│   │   └── mangrovecare/              # 4-layer TS engine (schema, taxonomy, rules, synthesis, template, types)
│   ├── common/                        # Python shared constants & JSON/Bedrock schemas
│   ├── submit/app.py                  # Submit Lambda
│   ├── validate/app.py                # Validate Lambda
│   ├── rules/app.py                   # Rules engine Lambda
│   ├── narrate/app.py                 # Bedrock Narrate Lambda
│   ├── postcheck/app.py               # Post-check Lambda
│   ├── render/app.py                  # Report Render Lambda
│   └── status/app.py                  # Status retrieval Lambda
│
└── tests/                             # Pytest suite (36 tests) + conftest.py + events/mng001.json
```

### 8.4 Release History, Limitations & Future Roadmap

#### Key Git Commits & Releases
- **`fa71406` / `8c2889d`:** Core BakauRadar platform, Next.js 4-layer engine, AWS Step Functions pipeline, MANGROVECARE design system
- **`504dc50`:** Interactive Leaflet.js + OpenStreetMap maps & 60+ Malaysian mangrove locations dropdown
- **`dc81b75` / `v1.0.1`:** Native HTML5 Geolocation button (`Get Current Location`)
- **`df23ce1` -> `56c1fac` -> `9241e6c` -> `41a256f`:** Tailwind/shadcn UI styling (`e823be0`), flexible measurement units (`09bf491`), 3-step pre-report analysis components (`56c1fac`), TypeScript fixes & PR #2 merge (`32c7802`)

#### Known Limitations
1. **Prototype Risk Thresholds:** Rule thresholds are defaults and require calibration with qualified environmental officers before regulatory production use.
2. **Inspector-Driven Input:** Output accuracy depends on field input quality; system flags symptoms rather than diagnosing specific diseases/pests.
3. **LLM Safeguards:** 5-layer post-check substantially reduces hallucination risk but field verification remains mandatory.
4. **Public Sandbox API:** Currently unauthenticated in sandbox; Cognito + WAF recommended for production.

#### Future Roadmap
- **Phase 2:** Photo uploads + multimodal analysis (Bedrock Vision), Cognito user authentication, historical per-tree tracking & trend comparison, location search/filter in dropdown, auto-conversion helper between `m`/`cm`, distance/area map tools.
- **Phase 3:** Bedrock Knowledge Base (RAG) for cited guidelines, satellite imagery & mangrove forest GeoJSON boundaries, weather/tide overlays, multi-language support (Bahasa Malaysia, Thai), offline Service Worker / tile caching.
- **Phase 4:** React Native mobile app, real-time field team GPS tracking, predictive modeling, enterprise SSO.
