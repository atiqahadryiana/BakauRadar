import { NextResponse } from "next/server";
import {
  deleteAssessmentRecord,
  getAssessmentById,
  updateAssessmentVerification,
} from "@/lib/mangrovecare/store";
import type { VerificationStatus } from "@/lib/mangrovecare/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  const { id } = await context.params;
  const record = await getAssessmentById(id);
  if (!record) {
    return NextResponse.json({ error: "Assessment record not found." }, { status: 404 });
  }
  return NextResponse.json(record);
}

export async function PATCH(req: Request, context: RouteContext) {
  const { id } = await context.params;
  let body: {
    verification_status?: VerificationStatus;
    verified_by?: string;
    verification_notes?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  if (body.verification_status !== "verified" && body.verification_status !== "pending_review") {
    return NextResponse.json(
      { error: "verification_status must be 'verified' or 'pending_review'." },
      { status: 400 }
    );
  }

  const updated = await updateAssessmentVerification(id, {
    verification_status: body.verification_status,
    verified_by: body.verified_by,
    verification_notes: body.verification_notes,
  });

  if (!updated) {
    return NextResponse.json({ error: "Assessment record not found." }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, context: RouteContext) {
  const { id } = await context.params;
  const deleted = await deleteAssessmentRecord(id);
  if (!deleted) {
    return NextResponse.json({ error: "Assessment record not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true, id });
}
