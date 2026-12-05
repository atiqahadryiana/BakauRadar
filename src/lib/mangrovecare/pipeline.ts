import { runDeterministicRuleEngine } from "./rules.ts";
import { validateInspectionInput } from "./schema.ts";
import { auditSynthesisCompliance, runDiagnosticSynthesis, type SynthesisOptions } from "./synthesis.ts";
import { renderLockedMarkdownReport } from "./template.ts";
import type { AssessmentPipelineResponse, RawInspectionInput } from "./types.ts";

export class ValidationGateError extends Error {
  public readonly errors: Array<{ field: string; message: string }>;
  public readonly warnings: string[];

  constructor(errors: Array<{ field: string; message: string }>, warnings: string[]) {
    super(errors.map((e) => `${e.field}: ${e.message}`).join("; "));
    this.name = "ValidationGateError";
    this.errors = errors;
    this.warnings = warnings;
  }
}

export async function runMangroveCarePipeline(
  rawInput: RawInspectionInput,
  synthesisOptions: SynthesisOptions = {}
): Promise<AssessmentPipelineResponse> {
  // Layer 1: Data Ingestion & Schema Validation (Completeness Gate)
  const validation = validateInspectionInput(rawInput);
  if (!validation.valid || !validation.normalized || !validation.completeness) {
    throw new ValidationGateError(validation.errors, validation.warnings);
  }

  // Layer 2: Deterministic Rule & Logic Engine
  const rules = runDeterministicRuleEngine(
    validation.normalized,
    validation.completeness,
    validation.parsed_keywords
  );

  // Layer 3: AI Diagnostic Synthesis (Hybrid Gemini / OpenAI / Offline Deterministic)
  const { assessment, metadata } = await runDiagnosticSynthesis(
    validation.normalized,
    validation.completeness,
    rules,
    synthesisOptions
  );

  // Layer 4: Locked Report Templating
  const markdownReport = renderLockedMarkdownReport(
    validation.normalized,
    validation.completeness,
    assessment
  );

  const guardrailAudit = auditSynthesisCompliance(
    assessment,
    validation.completeness,
    markdownReport
  );

  return {
    validation,
    rules,
    synthesis: {
      ...metadata,
      guardrail_audit: guardrailAudit,
    },
    assessment,
    markdown_report: markdownReport,
  };
}
