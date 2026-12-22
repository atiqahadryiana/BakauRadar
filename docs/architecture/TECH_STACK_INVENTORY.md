# BakauRadar Tech Stack Inventory

## Overview
Complete technology stack, API keys, infrastructure, and system architecture for BakauRadar (AI-powered mangrove health monitoring system deployed on AWS).

---

## Table of Contents
1. [Frontend Stack](#frontend-stack)
2. [Backend & Infrastructure](#backend--infrastructure)
3. [APIs & External Services](#apis--external-services)
4. [Database & Storage](#database--storage)
5. [AI/ML Models](#aiml-models)
6. [Deployment & DevOps](#deployment--devops)
7. [Environment Variables & API Keys](#environment-variables--api-keys)
8. [System Architecture](#system-architecture)

---

## Frontend Stack

### Core Framework
| Technology | Version | Purpose |
|-------------|---------|---------|
| **Next.js** | 15.3.3 | React-based full-stack web framework |
| **React** | 19.1.0 | UI component library |
| **React DOM** | 19.1.0 | React rendering engine |
| **TypeScript** | 5.8.3 | Type-safe JavaScript |

### UI Components & Styling
| Technology | Version | Purpose |
|-------------|---------|---------|
| **Radix UI (React Label)** | 2.1.18 | Accessible form labels |
| **Radix UI (React Select)** | 2.4.2 | Accessible dropdown/select component |
| **Radix UI (React Tabs)** | 1.2.2 | Accessible tab navigation |
| **Radix UI (React Dialog)** | 1.3.2 | Modal dialogs (dev dependency) |
| **Radix UI (React Dropdown Menu)** | 2.2.2 | Accessible dropdown menus (dev dependency) |
| **Radix UI (React Slot)** | 1.5.1 | Slot pattern utility (dev dependency) |
| **Tailwind CSS** | 4.1.8 | Utility-first CSS framework |
| **@tailwindcss/postcss** | 4.1.8 | Tailwind PostCSS plugin |
| **Class Variance Authority** | 0.7.1 | Type-safe component variant patterns |
| **clsx** | 2.1.1 | Conditional className utility |
| **Tailwind Merge** | 3.7.3 | Merge Tailwind class conflicts |

### Icons & Typography
| Technology | Version | Purpose |
|-------------|---------|---------|
| **lucide-react** | 0.511.0 | Icon library with 500+ SVG icons |
| **@fontsource/poppins** | 5.3.0 | Poppins font (self-hosted) |

### Content Rendering
| Technology | Version | Purpose |
|-------------|---------|---------|
| **react-markdown** | 10.1.0 | Markdown to React component parser |
| **remark-gfm** | 4.0.1 | GitHub-flavored markdown plugin |

### Mapping
| Technology | Version | Purpose |
|-------------|---------|---------|
| **maplibre-gl** | 4.7.1 | Vector map rendering for mangrove site location |

### Development Utilities
| Technology | Version | Purpose |
|-------------|---------|---------|
| **@types/node** | 22.15.29 | TypeScript Node.js types |
| **@types/react** | 19.1.6 | TypeScript React types |
| **@types/react-dom** | 19.1.5 | TypeScript React DOM types |
| **@swc/helpers** | 0.5.24 | SWC runtime helpers |

### Build Configuration
| File | Purpose |
|------|---------|
| `next.config.ts` | Next.js build configuration |
| `tsconfig.json` | TypeScript compiler configuration |
| `postcss.config.mjs` | PostCSS configuration for Tailwind |

---

## Backend & Infrastructure

### AWS Services (via SAM/CloudFormation)
| Service | Type | Purpose |
|---------|------|---------|
| **AWS Lambda** | Compute | Serverless functions for pipeline processing |
| **AWS Step Functions** | Orchestration | Workflow state machine for multi-step assessment |
| **AWS DynamoDB** | Database | NoSQL data store for assessment records |
| **AWS S3** | Storage | Report storage and static frontend hosting |
| **AWS API Gateway** | API | REST API endpoint for assessment submission |
| **AWS IAM** | Identity | Role-based access control and permissions |
| **AWS Bedrock** | AI/ML | Managed service for foundation models |
| **AWS CloudFormation** | IaC | Infrastructure as Code via SAM |

### Lambda Functions (Python 3.12)
| Function | Purpose | Timeout |
|----------|---------|---------|
| **ValidateFn** (`bakauradar-validate`) | Layer 1: Schema validation & completeness gate | 60s |
| **RulesFn** (`bakauradar-rules`) | Layer 2: Deterministic rule engine | 60s |
| **NarrateFn** (`bakauradar-narrate`) | Layer 3: AI diagnostic synthesis | 90s |
| **PostCheckFn** (`bakauradar-postcheck`) | Guardrail audit & compliance | 60s |
| **RenderFn** (`bakauradar-render`) | Layer 4: Markdown report generation | 60s |
| **SubmitFn** (`bakauradar-submit`) | API endpoint, triggers Step Functions | 60s |

### Python Runtime Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| **boto3** | >=1.28.0 | AWS SDK for Bedrock integration |
| **pytest** | >=7.0.0 | Testing framework |

---

## APIs & External Services

### LLM/AI APIs (Layer 3: Diagnostic Synthesis)

#### Google Gemini API
| Property | Value |
|----------|-------|
| **Provider** | Google Cloud AI Platform |
| **API Endpoint** | `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` |
| **Default Model** | `gemini-2.5-flash` |
| **Environment Variables** | `GEMINI_API_KEY`, `GEMINI_MODEL` |
| **Purpose** | AI-powered risk assessment synthesis |
| **Response Format** | JSON (application/json) |
| **Temperature** | 0.2 (deterministic output) |

#### OpenAI API
| Property | Value |
|----------|-------|
| **Provider** | OpenAI |
| **API Endpoint** | `https://api.openai.com/v1/chat/completions` |
| **Default Model** | `gpt-4o-mini` |
| **Environment Variables** | `OPENAI_API_KEY`, `OPENAI_MODEL` |
| **Purpose** | AI-powered risk assessment synthesis (fallback) |
| **Response Format** | JSON object |
| **Temperature** | 0.2 (deterministic output) |

#### Groq API
| Property | Value |
|----------|-------|
| **Provider** | Groq (High-speed inference) |
| **API Endpoint** | `https://api.groq.com/openai/v1/chat/completions` |
| **Default Model** | `openai/gpt-oss-120b` |
| **Environment Variables** | `GROQ_API_KEY`, `GROQ_MODEL` |
| **Purpose** | Fast AI synthesis (priority in auto mode) |
| **Response Format** | JSON |
| **Reasoning Effort** | low (token efficiency) |
| **Max Tokens** | 2048 |

### Database Services

#### Supabase (PostgreSQL-based)
| Property | Value |
|----------|-------|
| **Provider** | Supabase (PostgreSQL hosted backend) |
| **Service Type** | BaaS (Backend-as-a-Service) |
| **Environment Variables** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **Features** | Storage bucket (`bakauradar-photos`), Auth, Realtime |
| **SDK** | `@supabase/supabase-js` v2.120.0 |
| **Purpose** | Photo storage for mangrove assessments |

---

## Database & Storage

### DynamoDB (AWS)
| Attribute | Value |
|-----------|-------|
| **Table Name** | `MangroveAssessments` |
| **Billing Mode** | PAY_PER_REQUEST (on-demand) |
| **Primary Key** | `assessment_id` (String, Hash) |
| **Encryption** | SSE enabled (server-side) |
| **Purpose** | Store assessment records and metadata |

### S3 Buckets (AWS)
| Bucket | Purpose | Properties |
|--------|---------|-----------|
| `bakauradar-reports-{AccountId}` | Markdown reports | Versioning enabled |
| `bakauradar-frontend-{AccountId}` | Static frontend hosting | Website configuration, index.html |
| `bakauradar-photos` (Supabase) | Assessment photos | Cache control 3600s |

---

## AI/ML Models

### Foundation Models via AWS Bedrock

| Model | Provider | Use Case | Region |
|-------|----------|----------|--------|
| **anthropic.claude-opus-5** | Anthropic | Primary diagnostic synthesis | ap-southeast-5 |
| **gemini-2.5-flash** | Google | Fallback LLM synthesis | Global (via API) |
| **gpt-4o-mini** | OpenAI | Fallback LLM synthesis | Global (via API) |
| **openai/gpt-oss-120b** | Groq | Fast inference synthesis | Global (via API) |

### Pipeline Integration
- **Provider Selection**: Auto-fallback chain: Groq → Gemini → OpenAI → Offline deterministic
- **Offline Fallback**: Built-in deterministic rule-based synthesis (no external API required)

---

## Deployment & DevOps

### Infrastructure as Code
| Tool | Purpose | File |
|------|---------|------|
| **AWS SAM** | Serverless infrastructure definition | `template.yaml` |
| **SAM CLI** | Local testing and deployment | `samconfig.toml` |
| **CloudFormation** | Stack deployment via SAM |  |

### Configuration Files
| File | Purpose |
|------|---------|
| `samconfig.toml` | SAM CLI configuration (region, capabilities, parameter overrides) |
| `template.yaml` | AWS SAM template (Lambda, Step Functions, DynamoDB, S3, API Gateway, IAM) |
| `.aws-sam/` | SAM build cache and artifacts |

### Deployment Parameters
| Parameter | Value |
|-----------|-------|
| **Stack Name** | `bakauradar-app` |
| **Region** | `ap-southeast-5` (Indonesia — close to mangrove sites) |
| **Capabilities** | `CAPABILITY_IAM` (creates IAM roles) |
| **Profile** | `sandbox` |
| **Account ID** | `318095823588` (AWS Account) |

---

## Environment Variables & API Keys

### Frontend Environment Variables (`.env.local` / `.env.local.example`)

```env
# Supabase Configuration (Photo Storage)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# AWS Configuration (Lambda Endpoints)
AWS_REGION=ap-southeast-5
AWS_ACCOUNT_ID=318095823588

# API Endpoint
NEXT_PUBLIC_API_ENDPOINT=https://your-api-endpoint.amazonaws.com/prod
```

### LLM API Keys (`.env.example`)

```env
# Google Gemini (Optional - Falls back to offline if not configured)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

# OpenAI (Optional - Falls back to offline if not configured)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

# Groq (Optional - High-speed inference)
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
```

### SAM Deployment Parameters (`samconfig.toml`)

```toml
[default.deploy.parameters]
ModelId                = "anthropic.claude-opus-5"
KiroApiKey             = "ksk_MPt2teK0jAXJ8Ghx6JftDYOuN2LjYGoP"
GroqApiKey             = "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"
```

---

## System Architecture

### Multi-Layer Assessment Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│                      BakauRadar Assessment Pipeline               │
└─────────────────────────────────────────────────────────────────┘

LAYER 1: DATA INGESTION & VALIDATION
├─ Input: Tree condition, root state, soil, erosion, etc.
├─ Function: ValidateFn (Lambda)
├─ Output: Normalized inspection record + completeness report
└─ Fallback: Validation errors block progression

LAYER 2: DETERMINISTIC RULE ENGINE
├─ Input: Normalized record + completeness report
├─ Function: RulesFn (Lambda)
├─ Rules: Canopy health, root/soil stability, risk classification
├─ Output: Preliminary risk + inspection priority + baseline actions
└─ Purpose: Epistemic grounding (confirmed vs. potential)

LAYER 3: AI DIAGNOSTIC SYNTHESIS (HYBRID)
├─ Input: Record + rules output + completeness gaps
├─ Function: NarrateFn (Lambda + LLM API)
├─ Provider Chain:
│  ├─ Groq (fastest, lowest cost)
│  ├─ Gemini (reliable fallback)
│  ├─ OpenAI (reliable fallback)
│  └─ Offline Deterministic (always available)
├─ Output: SynthesizedAssessment (JSON)
│  ├─ assigned_condition
│  ├─ preliminary_risk
│  ├─ inspection_priority
│  ├─ diagnostic_rationale
│  ├─ risk_explanation
│  ├─ potential_risks (with epistemic hedging)
│  ├─ recommended_actions (mapped to observations)
│  ├─ reinspection_interval
│  ├─ target_verification_metrics
│  └─ conclusion
└─ Hallucination Prevention: Guardrails prevent fabrication of missing fields

LAYER 4: GUARDRAIL AUDIT & COMPLIANCE
├─ Function: PostCheckFn (Lambda)
├─ Checks:
│  ├─ Hallucination prevention banner
│  ├─ Epistemic hedging (may/could/potential)
│  ├─ No fabricated missing fields
│  └─ Compliance notes
└─ Output: GuardrailAudit report

LAYER 5: MARKDOWN REPORT RENDERING
├─ Function: RenderFn (Lambda)
├─ Output: Locked markdown report
│  ├─ Executive summary
│  ├─ Field observations
│  ├─ Risk analysis
│  ├─ Recommended actions
│  ├─ Reinspection scheduling
│  └─ Disclaimer/caveat
└─ Storage: S3 (bakauradar-reports-{AccountId})

ORCHESTRATION: AWS Step Functions State Machine
├─ Validate → Rules → Narrate → PostCheck → Render
├─ Error handling: Narrate failures fallback to offline synthesis
└─ Idempotency: Assessment ID ensures consistency
```

### Data Flow

```
┌─────────────────────┐
│   Web UI (Next.js)  │
│  - Form entry       │
│  - Photo upload     │
│  - Map picker       │
└──────────┬──────────┘
           │
           ↓ POST /assessments
┌──────────────────────────┐
│   API Gateway (AWS)      │
│   - REST endpoint        │
│   - CORS enabled         │
└──────────┬───────────────┘
           │
           ↓ Triggers
┌──────────────────────────────┐
│   Submit Lambda (SubmitFn)   │
│   - Stores to DynamoDB       │
│   - Starts Step Function     │
└──────────┬───────────────────┘
           │
           ↓
┌──────────────────────────────────┐
│  AWS Step Functions State Machine│
│  Orchestrates 5-layer pipeline   │
└──────────┬───────────────────────┘
           │
        ┌──┴──────────────────────────┐
        │                             │
        ↓                             ↓
   ┌─────────┐             ┌──────────────────┐
   │Validate │ → Rules → │ Narrate (LLM API │
   │  Fn     │             │  or offline)     │
   └─────────┘             └────────┬─────────┘
                                    │
                        ┌───────────┴────────┐
                        │                    │
                        ↓                    ↓
                   ┌──────────┐      ┌──────────────┐
                   │PostCheck │ → │ Render Fn    │
                   │   Fn     │      │ (Report Gen) │
                   └──────────┘      └────────┬─────┘
                                             │
                                             ↓
                                      ┌────────────────┐
                                      │ S3 Reports     │
                                      │ DynamoDB       │
                                      │ Supabase Photos│
                                      └────────────────┘
                                             │
                                             ↓
                                      ┌────────────────┐
                                      │ Web UI Display │
                                      │ Report View    │
                                      └────────────────┘
```

### Component Architecture

```
MangroveCareApp (Main Container)
├─ AppTabContainer
│  ├─ FormGrid (Tab: Inspection Form)
│  │  ├─ TreeIdInput
│  │  ├─ SpeciesCombobox
│  │  ├─ SitePlotSection
│  │  ├─ FormGrid fields (conditions, damage, etc.)
│  │  ├─ PhotoUpload (Supabase storage)
│  │  ├─ MapPicker (MapLibre GL)
│  │  └─ Submit button
│  │
│  ├─ RegistryView (Tab: Assessment History)
│  │  └─ Assessment records from DynamoDB
│  │
│  ├─ PreviewPage (Tab: Results)
│  │  ├─ RecommendedActions
│  │  ├─ ReportPage (Markdown rendered)
│  │  └─ Assessment details
│  │
│  └─ ThemeToggle + Theme controls
│
├─ UI Components (shadcn/ui + Radix)
│  ├─ Button
│  ├─ Card
│  ├─ Input
│  ├─ Label
│  ├─ Select
│  ├─ Tabs
│  └─ Dialog
│
└─ Theme System
   ├─ Poppins typography
   ├─ Tailwind utilities
   └─ Dark/light mode toggle

API Integration
├─ Supabase (@supabase/supabase-js)
│  └─ Photo uploads to bakauradar-photos bucket
├─ AWS API Gateway
│  └─ POST /assessments → SubmitFn Lambda
└─ AWS Lambda responses
   └─ Assessment results (DynamoDB + S3 reports)
```

---

## Validation & Testing

### Testing Framework
| Tool | Version | Purpose |
|------|---------|---------|
| **pytest** | >=7.0.0 | Python unit tests for backend |
| **Node test runner** | Built-in | TypeScript pipeline tests |

### Test Files
| File | Purpose |
|------|---------|
| `src/lib/mangrovecare/__tests__/pipeline.test.ts` | End-to-end pipeline validation |
| `src/lib/mangrovecare/__tests__/store.test.ts` | State management tests |
| `test-step-function.py` | Step Functions execution tests |
| `test-integration.py` | Integration tests |

---

## Security & Compliance

### IAM Policies (AWS)
| Policy | Permissions |
|--------|------------|
| **LambdaRole** | DynamoDB (Put, Get, Update), S3 (Put, Get), Bedrock (InvokeModel) |
| **SubmitLambdaRole** | DynamoDB (Put), Step Functions (StartExecution) |
| **StepFunctionRole** | Lambda (InvokeFunction for all 5 functions) |

### Encryption
| Service | Encryption |
|---------|-----------|
| **DynamoDB** | Server-side encryption (SSE) enabled |
| **S3** | Bucket versioning + standard encryption |
| **Supabase** | TLS in transit, managed by Supabase |
| **API Keys** | Environment variables only (not hardcoded) |

### CORS & API Security
- **API Gateway CORS**: Allows GET, POST, PUT, DELETE, OPTIONS from `'*'`
- **Headers**: Content-Type, Authorization, X-Amz-Date, X-Api-Key
- **Auth Method**: Supabase JWT for photo uploads (via NEXT_PUBLIC_SUPABASE_ANON_KEY)

---

## Monitoring & Logs

### AWS CloudWatch
- **Lambda logs**: Automatic via `AWSLambdaBasicExecutionRole`
- **Step Functions**: Execution history and state transitions
- **DynamoDB**: CloudWatch metrics (read/write capacity, latency)

### Application Logs
| Component | Logging |
|-----------|---------|
| **Frontend** | Browser console + error tracking |
| **Lambda** | CloudWatch Logs (10-min retention by default) |
| **Supabase** | Storage logs via dashboard |

---

## Scaling & Performance

### Auto-Scaling
| Resource | Scaling |
|----------|---------|
| **Lambda** | Auto-scales (concurrent executions limit: 1000) |
| **DynamoDB** | On-demand billing (auto-scales read/write capacity) |
| **API Gateway** | Managed by AWS (auto-scales) |
| **Step Functions** | Standard workflows (up to 25,000 req/s) |

### Timeouts
| Function | Timeout | Rationale |
|----------|---------|-----------|
| ValidateFn | 60s | Schema validation + normalization |
| RulesFn | 60s | Rule engine logic |
| NarrateFn | 90s | LLM API calls (longer for reliability) |
| PostCheckFn | 60s | Guardrail audit |
| RenderFn | 60s | Markdown report generation |

---

## Development Setup

### Prerequisites
```bash
# Node.js/npm
node -v  # v20+
npm -v

# Python
python3 -v  # 3.12+

# AWS CLI
aws --version

# AWS SAM CLI
sam --version
```

### Local Development

```bash
# Frontend
npm install
npm run dev  # Runs Next.js dev server on http://localhost:3000

# Backend (requires AWS credentials)
sam build
sam local start-api  # Emulates API Gateway locally
sam local start-lambda  # Emulates Lambda locally

# Testing
npm test  # TypeScript tests
pytest    # Python tests
```

### Deployment

```bash
# Deploy to AWS (requires AWS CLI configured)
sam build
sam deploy --guided  # First time setup
sam deploy            # Subsequent deployments
```

---

## Summary Table: Tech Stack by Category

| Category | Technologies | Count |
|----------|--------------|-------|
| **Frontend Framework** | Next.js 15, React 19, TypeScript 5 | 3 |
| **UI Components** | Radix UI (6 libs), Tailwind CSS, shadcn/ui | 8 |
| **APIs** | Gemini, OpenAI, Groq, Supabase, AWS API Gateway | 5 |
| **AI Models** | Claude Opus 5, Gemini 2.5, GPT-4o Mini, GPT-OSS 120B | 4 |
| **Databases** | DynamoDB, PostgreSQL (Supabase), S3 | 3 |
| **AWS Services** | Lambda, Step Functions, API Gateway, DynamoDB, S3, Bedrock, IAM | 7 |
| **Backend Runtime** | Python 3.12, boto3 | 2 |
| **Build Tools** | Next.js, SAM, CloudFormation, TypeScript | 4 |
| **Testing** | pytest, Node test runner | 2 |
| **Dev Dependencies** | @types/*, Tailwind plugins, Radix UI | 10+ |
| **Total Dependencies** | ~50 npm packages + Python SDK | 50+ |

---

## API Endpoint Reference

```
Endpoint: https://{api-id}.execute-api.ap-southeast-5.amazonaws.com/prod

POST /assessments
├─ Request: RawInspectionInput (tree condition, photos, etc.)
├─ Processing: 5-layer pipeline via Step Functions
└─ Response: AssessmentPipelineResponse + markdown report

Request Example:
{
  "tree_id": "MNG-001",
  "species": "Rhizophora apiculata",
  "tree_condition": "Fair",
  "root_condition": "Partially exposed roots",
  "leaf_condition": "Healthy",
  "erosion_signs": "Visible erosion near the tree"
}

Response Example:
{
  "assessment_id": "uuid",
  "condition": "Moderate Risk",
  "preliminary_risk": "High",
  "inspection_priority": "Medium",
  "recommended_actions": [...],
  "markdown_report": "# Assessment Report\n...",
  "synthesis_metadata": {...}
}
```

---

**Last Updated**: December 2026  
**Region**: ap-southeast-5 (Indonesia)  
**Account**: 318095823588  
**Status**: Production Ready
