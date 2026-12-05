# BakauRadar

A Next.js (TypeScript) full-stack web application implementing the 4-layer AI Mangrove Inspection and Preliminary Risk Assessment workflow defined in `workflow.md`.

## Architecture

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

## Getting Started

```bash
npm install
npm test
npm run dev
```

Copy `.env.example` to `.env.local` if you want server-side Gemini or OpenAI synthesis enabled by default. Without any API keys, the prototype runs in deterministic offline synthesis mode out of the box.
