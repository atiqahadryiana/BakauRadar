import type { AssessmentPipelineResponse, RawInspectionInput } from "@/lib/mangrovecare/types";

// Kiro's ksk_ API key only works with the local kiro-cli binary and has no
// public HTTP API for serverless or browser callers; Groq is used instead.
const GROQ_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY ?? "";

export const isGroqConfigured = GROQ_KEY.length > 0;

const SUMMARY_SECTION_TITLES = [
  "Executive Summary",
  "Ecological Observations",
  "Risk Analysis",
  "Priority Actions",
  "Follow-Up Schedule",
] as const;

export interface ParsedSummarySection {
  number: number;
  title: string;
  body: string;
}

export async function generateGroqSummary(
  prompt: string
): Promise<{ text: string; provider: string }> {
  if (!GROQ_KEY) {
    throw new Error(
      "Groq API key not configured. Set NEXT_PUBLIC_GROQ_API_KEY in .env.local."
    );
  }
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1536,
      temperature: 0.4,
      reasoning_effort: "low",
    }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error?.message ?? `Groq ${res.status}`);
  const text = j.choices?.[0]?.message?.content ?? "";
  if (!text) throw new Error("Groq returned an empty response");
  return { text, provider: "Groq — GPT-OSS 120B" };
}

/**
 * Split numbered summary sections on known titles rather than blank lines,
 * since models are inconsistent about adding blank lines after headings.
 */
export function parseAiSummary(raw: string): {
  sections: ParsedSummarySection[];
  disclaimer: string | null;
} {
  const titlePattern = SUMMARY_SECTION_TITLES.map((t) =>
    t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  ).join("|");
  const headingRe = new RegExp(`(\\d+)\\.\\s*(${titlePattern})\\b[:.]?\\s*`, "g");

  const matches: Array<{
    index: number;
    number: number;
    title: string;
    matchEnd: number;
  }> = [];
  let m: RegExpExecArray | null;
  while ((m = headingRe.exec(raw)) !== null) {
    matches.push({
      index: m.index,
      number: Number(m[1]),
      title: m[2],
      matchEnd: m.index + m[0].length,
    });
  }

  if (matches.length === 0) {
    return {
      sections: [{ number: 1, title: "Summary", body: raw.trim() }],
      disclaimer: null,
    };
  }

  const sections: ParsedSummarySection[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].matchEnd;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const body = raw.slice(start, end).trim();
    sections.push({ number: matches[i].number, title: matches[i].title, body });
  }

  // Extract trailing AI disclaimer so it renders as a distinct callout.
  let disclaimer: string | null = null;
  const last = sections[sections.length - 1];
  const disclaimerMatch = last.body.match(
    /(This summary is AI-generated[^.]*\.)\s*$/i
  );
  if (disclaimerMatch) {
    disclaimer = disclaimerMatch[1].trim();
    last.body = last.body.slice(0, disclaimerMatch.index).trim();
  }

  return { sections, disclaimer };
}

export function buildReportSummaryPrompt(
  a: AssessmentPipelineResponse,
  f: RawInspectionInput
): string {
  return `You are BakauRadar, an AI mangrove ecosystem assessment assistant for field officers.

Produce a concise, professional field-report summary from the following inspection data. Write in plain English with no markdown symbols, no asterisks, no bullet dashes. Structure your response with these five numbered sections: 1. Executive Summary, 2. Ecological Observations, 3. Risk Analysis, 4. Priority Actions, 5. Follow-Up Schedule.

INSPECTION DATA:
Tree ID: ${f.tree_id ?? "—"}
Species: ${f.species ?? "—"}
Site: ${f.site_name ?? "—"} | Plot: ${f.plot_code ?? "—"}
Inspection Date: ${f.inspection_date ?? "—"} | Inspector: ${f.inspector_name ?? "—"}
Height: ${f.height_m ?? "—"} m | DBH: ${f.trunk_diameter_cm ?? "—"} cm
Coordinates: ${f.coordinates ?? "—"}

Condition Assessments:
  Overall Tree Condition: ${f.tree_condition ?? "—"}
  Root Condition: ${f.root_condition ?? "—"}
  Leaf / Canopy Condition: ${f.leaf_condition ?? "—"}
  Soil Condition: ${f.soil_condition ?? "—"}
  Water Condition: ${f.water_condition ?? "—"}

Environmental Observations:
  Signs of Erosion: ${f.signs_of_erosion ?? "—"}
  Physical Damage: ${f.physical_damage ?? "—"}
  Additional Observations: ${f.observations ?? "—"}

AI Pipeline Results:
  Assigned Condition: ${a.assessment.assigned_condition ?? "—"}
  Preliminary Risk: ${a.assessment.preliminary_risk ?? "—"}
  Follow-Up Interval: ${a.rules.reinspection_interval ?? "—"}
  Recommended Actions (${a.rules.recommended_actions?.length ?? 0}):
${a.rules.recommended_actions?.map((r, i) => `    ${i + 1}. [${r.category}] ${r.action}`).join("\n") ?? "    None"}

Write a 350-500 word narrative that a forestry officer can read in under 2 minutes. End with a one-sentence disclaimer: "This summary is AI-generated and must be verified by a qualified field officer before management decisions are made."`;
}
