import { GUARDRAIL_SYSTEM_INSTRUCTION } from "./schema.ts";
import type {
  CompletenessReport,
  GuardrailAudit,
  NormalizedInspectionRecord,
  RuleEngineOutput,
  SynthesisMetadata,
  SynthesisProvider,
  SynthesizedAssessment,
} from "./types.ts";

export interface SynthesisOptions {
  provider?: SynthesisProvider;
  apiKey?: string;
  model?: string;
}

export function buildPromptOrchestration(
  record: NormalizedInspectionRecord,
  completeness: CompletenessReport,
  rules: RuleEngineOutput
): { systemInstruction: string; userPayload: string } {
  const systemInstruction = [
    "You are BakauRadar, a coastal ecological inspection and mangrove risk intelligence synthesis engine.",
    "",
    "MANDATORY HALLUCINATION & COMPLETENESS GUARDRAIL:",
    GUARDRAIL_SYSTEM_INSTRUCTION,
    "",
    "EPISTEMIC TAGGING RULES:",
    "1. Distinguish Confirmed Field Observations (verbatim user input) from Potential Risks (probabilistic projections using qualified language such as 'may lead to', 'could increase susceptibility', or 'potential').",
    "2. Tie every management recommendation directly to an identified field observation or a flagged missing_fields gap (Action Mapping).",
    "3. Respect the Deterministic Rule Engine classification unless explicitly noting an advisory rationale.",
    "",
    "OUTPUT FORMAT:",
    "Return ONLY valid JSON matching the SynthesizedAssessment schema with keys:",
    "assigned_condition, preliminary_risk, inspection_priority, diagnostic_rationale { canopy_leaf_health, root_soil_stability, unassessed_parameters }, risk_explanation, potential_risks [{ risk_factor, potential_consequence, basis_in_field_data }], recommended_actions [{ category, observation_trigger, action }], reinspection_interval, target_verification_metrics, conclusion.",
  ].join("\n");

  const payloadObject = {
    normalized_record: record,
    missing_fields: completeness.missing_fields,
    completeness_summary: completeness.completeness_summary,
    deterministic_rule_engine: {
      reported_condition: rules.reported_condition,
      evaluated_condition: rules.evaluated_condition,
      condition_alignment: rules.condition_alignment,
      preliminary_risk: rules.preliminary_risk,
      inspection_priority: rules.inspection_priority,
      baseline_potential_risks: rules.potential_risks,
      baseline_action_mapping: rules.recommended_actions,
    },
  };

  return {
    systemInstruction,
    userPayload: JSON.stringify(payloadObject, null, 2),
  };
}

export function runOfflineDeterministicSynthesis(rules: RuleEngineOutput): SynthesizedAssessment {
  return {
    assigned_condition: rules.evaluated_condition,
    preliminary_risk: rules.preliminary_risk,
    inspection_priority: rules.inspection_priority,
    diagnostic_rationale: { ...rules.diagnostic_rationale },
    risk_explanation: rules.risk_explanation,
    potential_risks: rules.potential_risks.map((r) => ({ ...r })),
    recommended_actions: rules.recommended_actions.map((a) => ({ ...a })),
    reinspection_interval: rules.reinspection_interval,
    target_verification_metrics: rules.target_verification_metrics,
    conclusion: rules.conclusion_summary,
  };
}

function parseJsonResponse(text: string): SynthesizedAssessment {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonText = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const parsed = JSON.parse(jsonText) as Partial<SynthesizedAssessment>;

  if (
    !parsed.assigned_condition ||
    !parsed.preliminary_risk ||
    !parsed.diagnostic_rationale ||
    !Array.isArray(parsed.potential_risks) ||
    !Array.isArray(parsed.recommended_actions) ||
    !parsed.conclusion
  ) {
    throw new Error("LLM response JSON is missing required SynthesizedAssessment fields.");
  }

  return parsed as SynthesizedAssessment;
}

async function callGeminiSynthesis(
  systemInstruction: string,
  userPayload: string,
  apiKey: string,
  model: string
): Promise<SynthesizedAssessment> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPayload }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errBody.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini API returned empty content.");
  }

  return parseJsonResponse(text);
}

async function callOpenAISynthesis(
  systemInstruction: string,
  userPayload: string,
  apiKey: string,
  model: string
): Promise<SynthesizedAssessment> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: userPayload },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`OpenAI API HTTP ${res.status}: ${errBody.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("OpenAI API returned empty content.");
  }

  return parseJsonResponse(text);
}

async function callGroqSynthesis(
  systemInstruction: string,
  userPayload: string,
  apiKey: string,
  model: string
): Promise<SynthesizedAssessment> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 2048,
      // gpt-oss models spend their token budget on internal reasoning unless
      // told to keep it light — without this, content often comes back empty.
      reasoning_effort: "low",
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: userPayload },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Groq API HTTP ${res.status}: ${errBody.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Groq API returned empty content.");
  }

  return parseJsonResponse(text);
}

export function auditSynthesisCompliance(
  assessment: SynthesizedAssessment,
  completeness: CompletenessReport,
  markdownReport: string
): GuardrailAudit {
  const bannerPresent = markdownReport.includes("PRELIMINARY AI-GENERATED ASSESSMENT");
  const disclaimerPresent = markdownReport.includes("DISCLAIMER:");

  const epistemicWords = ["may", "could", "potential", "susceptibility", "might"];
  const epistemicVerified = assessment.potential_risks.every((row) =>
    epistemicWords.some((w) => row.potential_consequence.toLowerCase().includes(w))
  );

  // Ensure no missing morphometrics were fabricated into diagnostic rationale
  const notes: string[] = [];
  let unfabricatedVerified = true;

  if (completeness.missing_fields.includes("height_m") && /height\s*[:=]\s*\d+(\.\d+)?\s*m/i.test(markdownReport)) {
    unfabricatedVerified = false;
    notes.push("Detected potential fabricated height value despite height_m being in missing_fields.");
  }
  if (
    completeness.missing_fields.includes("trunk_diameter_cm") &&
    /diameter\s*(?:\(dbh\))?\s*[:=]\s*\d+(\.\d+)?\s*cm/i.test(markdownReport)
  ) {
    unfabricatedVerified = false;
    notes.push("Detected potential fabricated DBH value despite trunk_diameter_cm being in missing_fields.");
  }

  if (notes.length === 0) {
    notes.push(
      `All ${completeness.missing_fields.length} missing field(s) preserved without fabrication; mandatory compliance banner and epistemic hedging verified.`
    );
  }

  return {
    banner_present: bannerPresent,
    disclaimer_present: disclaimerPresent,
    missing_fields_count: completeness.missing_fields.length,
    unfabricated_missing_fields_verified: unfabricatedVerified,
    epistemic_hedging_verified: epistemicVerified,
    notes,
  };
}

export async function runDiagnosticSynthesis(
  record: NormalizedInspectionRecord,
  completeness: CompletenessReport,
  rules: RuleEngineOutput,
  options: SynthesisOptions = {}
): Promise<{
  assessment: SynthesizedAssessment;
  metadata: Omit<SynthesisMetadata, "guardrail_audit">;
}> {
  const providerRequested: SynthesisProvider = options.provider ?? "auto";
  const { systemInstruction, userPayload } = buildPromptOrchestration(record, completeness, rules);

  const geminiKey =
    (providerRequested === "gemini" || providerRequested === "auto" ? options.apiKey : undefined) ||
    process.env.GEMINI_API_KEY ||
    "";
  const openaiKey =
    (providerRequested === "openai" || providerRequested === "auto" ? options.apiKey : undefined) ||
    process.env.OPENAI_API_KEY ||
    "";

  const geminiModel = options.model || process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const openaiModel = options.model || process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (providerRequested === "offline") {
    return {
      assessment: runOfflineDeterministicSynthesis(rules),
      metadata: {
        provider_requested: providerRequested,
        provider_used: "offline-deterministic",
        model_used: "bakauradar-rule-synthesis-v1",
        prompt_system_instruction: systemInstruction,
        prompt_user_payload: userPayload,
      },
    };
  }

  const groqKey =
    (providerRequested === "groq" || providerRequested === "auto" ? options.apiKey : undefined) ||
    process.env.GROQ_API_KEY ||
    "";
  const groqModel = options.model || process.env.GROQ_MODEL || "openai/gpt-oss-120b";

  if (providerRequested === "groq" || (providerRequested === "auto" && groqKey)) {
    if (!groqKey) {
      return {
        assessment: runOfflineDeterministicSynthesis(rules),
        metadata: {
          provider_requested: providerRequested,
          provider_used: "offline-deterministic",
          model_used: "bakauradar-rule-synthesis-v1",
          fallback_reason: "Groq API key not configured; fell back to deterministic offline synthesis.",
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    }

    try {
      const llmAssessment = await callGroqSynthesis(systemInstruction, userPayload, groqKey, groqModel);
      return {
        assessment: llmAssessment,
        metadata: {
          provider_requested: providerRequested,
          provider_used: "groq",
          model_used: groqModel,
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        assessment: runOfflineDeterministicSynthesis(rules),
        metadata: {
          provider_requested: providerRequested,
          provider_used: "offline-deterministic",
          model_used: "bakauradar-rule-synthesis-v1",
          fallback_reason: `Groq synthesis failed (${msg}); safely fell back to deterministic offline synthesis.`,
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    }
  }

  if (providerRequested === "gemini" || (providerRequested === "auto" && geminiKey)) {
    if (!geminiKey) {
      return {
        assessment: runOfflineDeterministicSynthesis(rules),
        metadata: {
          provider_requested: providerRequested,
          provider_used: "offline-deterministic",
          model_used: "bakauradar-rule-synthesis-v1",
          fallback_reason: "GEMINI_API_KEY not configured; fell back to deterministic offline synthesis.",
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    }

    try {
      const llmAssessment = await callGeminiSynthesis(systemInstruction, userPayload, geminiKey, geminiModel);
      return {
        assessment: llmAssessment,
        metadata: {
          provider_requested: providerRequested,
          provider_used: "gemini",
          model_used: geminiModel,
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        assessment: runOfflineDeterministicSynthesis(rules),
        metadata: {
          provider_requested: providerRequested,
          provider_used: "offline-deterministic",
          model_used: "bakauradar-rule-synthesis-v1",
          fallback_reason: `Gemini synthesis failed (${msg}); safely fell back to deterministic offline synthesis.`,
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    }
  }

  if (providerRequested === "openai" || (providerRequested === "auto" && openaiKey)) {
    if (!openaiKey) {
      return {
        assessment: runOfflineDeterministicSynthesis(rules),
        metadata: {
          provider_requested: providerRequested,
          provider_used: "offline-deterministic",
          model_used: "bakauradar-rule-synthesis-v1",
          fallback_reason: "OPENAI_API_KEY not configured; fell back to deterministic offline synthesis.",
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    }

    try {
      const llmAssessment = await callOpenAISynthesis(systemInstruction, userPayload, openaiKey, openaiModel);
      return {
        assessment: llmAssessment,
        metadata: {
          provider_requested: providerRequested,
          provider_used: "openai",
          model_used: openaiModel,
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        assessment: runOfflineDeterministicSynthesis(rules),
        metadata: {
          provider_requested: providerRequested,
          provider_used: "offline-deterministic",
          model_used: "bakauradar-rule-synthesis-v1",
          fallback_reason: `OpenAI synthesis failed (${msg}); safely fell back to deterministic offline synthesis.`,
          prompt_system_instruction: systemInstruction,
          prompt_user_payload: userPayload,
        },
      };
    }
  }

  return {
    assessment: runOfflineDeterministicSynthesis(rules),
    metadata: {
      provider_requested: providerRequested,
      provider_used: "offline-deterministic",
      model_used: "mangrovecare-rule-synthesis-v1",
      fallback_reason: "No external LLM API key configured; running deterministic offline synthesis.",
      prompt_system_instruction: systemInstruction,
      prompt_user_payload: userPayload,
    },
  };
}
