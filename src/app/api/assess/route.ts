import { NextResponse } from "next/server";
import { runMangroveCarePipeline, ValidationGateError } from "@/lib/mangrovecare/pipeline";
import { saveAssessmentRecord } from "@/lib/mangrovecare/store";
import { MANGROVE_TAXONOMY_DB } from "@/lib/mangrovecare/taxonomy";
import type { RawInspectionInput, SynthesisProvider } from "@/lib/mangrovecare/types";

export async function GET() {
  return NextResponse.json({
    service: "BakauRadar Assessment Pipeline API",
    version: "1.1.0",
    configured_providers: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      openai: Boolean(process.env.OPENAI_API_KEY),
      offline_deterministic: true,
    },
    taxonomy: MANGROVE_TAXONOMY_DB.map((t) => ({
      scientific_name: t.scientific_name,
      common_name: t.common_name,
      local_name: t.local_name,
    })),
  });
}

interface AssessRequestBody {
  inspection?: RawInspectionInput;
  save?: boolean;
  synthesis?: {
    provider?: SynthesisProvider;
    apiKey?: string;
    model?: string;
  };
}

export async function POST(req: Request) {
  let body: AssessRequestBody;
  try {
    body = (await req.json()) as AssessRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const inspection = body.inspection ?? (body as unknown as RawInspectionInput);

  try {
    const result = await runMangroveCarePipeline(inspection, {
      provider: body.synthesis?.provider ?? "auto",
      apiKey: body.synthesis?.apiKey,
      model: body.synthesis?.model,
    });

    let savedRecordId: string | null = null;
    let verificationStatus: "pending_review" | "verified" | null = null;

    if (body.save !== false) {
      const saved = await saveAssessmentRecord(inspection, result);
      savedRecordId = saved.id;
      verificationStatus = saved.verification_status;
    }

    return NextResponse.json(
      {
        ...result,
        record_id: savedRecordId,
        verification_status: verificationStatus,
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof ValidationGateError) {
      return NextResponse.json(
        {
          error: "Schema & Completeness Gate validation failed.",
          validation_errors: err.errors,
          warnings: err.warnings,
        },
        { status: 422 }
      );
    }

    const message = err instanceof Error ? err.message : "Unexpected pipeline error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
