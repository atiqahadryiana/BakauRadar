import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  AssessmentPipelineResponse,
  AssessmentRecord,
  RawInspectionInput,
  RegistrySummary,
  RiskLevel,
  TreeCondition,
  VerificationStatus,
} from "./types.ts";

const DEFAULT_STORE_DIR = path.join(process.cwd(), ".data");
const DEFAULT_STORE_FILE = path.join(DEFAULT_STORE_DIR, "assessments.json");

function resolveStoreFile(customPath?: string): string {
  return customPath || process.env.BAKAURADAR_STORE_PATH || DEFAULT_STORE_FILE;
}

export async function readAllAssessments(storePath?: string): Promise<AssessmentRecord[]> {
  const filePath = resolveStoreFile(storePath);
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as AssessmentRecord[];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return [];
    throw err;
  }
}

async function writeAllAssessments(
  records: AssessmentRecord[],
  storePath?: string
): Promise<void> {
  const filePath = resolveStoreFile(storePath);
  const dir = path.dirname(filePath);
  await mkdir(dir, { recursive: true });
  const tempPath = `${filePath}.${randomUUID()}.tmp`;
  await writeFile(tempPath, JSON.stringify(records, null, 2), "utf8");
  await rename(tempPath, filePath);
}

export async function saveAssessmentRecord(
  rawInput: RawInspectionInput,
  pipeline: AssessmentPipelineResponse,
  storePath?: string
): Promise<AssessmentRecord> {
  const records = await readAllAssessments(storePath);
  const now = new Date().toISOString();
  const record: AssessmentRecord = {
    id: randomUUID(),
    created_at: now,
    updated_at: now,
    verification_status: "pending_review",
    verified_by: null,
    verified_at: null,
    verification_notes: null,
    raw_input: rawInput,
    pipeline,
  };

  records.unshift(record);
  await writeAllAssessments(records, storePath);
  return record;
}

export async function getAssessmentById(
  id: string,
  storePath?: string
): Promise<AssessmentRecord | null> {
  const records = await readAllAssessments(storePath);
  return records.find((r) => r.id === id) ?? null;
}

export async function updateAssessmentVerification(
  id: string,
  update: {
    verification_status: VerificationStatus;
    verified_by?: string | null;
    verification_notes?: string | null;
  },
  storePath?: string
): Promise<AssessmentRecord | null> {
  const records = await readAllAssessments(storePath);
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  const now = new Date().toISOString();
  const existing = records[idx];
  const isVerified = update.verification_status === "verified";

  const updated: AssessmentRecord = {
    ...existing,
    updated_at: now,
    verification_status: update.verification_status,
    verified_by: isVerified ? (update.verified_by?.trim() || "Environmental Officer") : null,
    verified_at: isVerified ? now : null,
    verification_notes: update.verification_notes?.trim() || null,
  };

  records[idx] = updated;
  await writeAllAssessments(records, storePath);
  return updated;
}

export async function deleteAssessmentRecord(
  id: string,
  storePath?: string
): Promise<boolean> {
  const records = await readAllAssessments(storePath);
  const filtered = records.filter((r) => r.id !== id);
  if (filtered.length === records.length) return false;
  await writeAllAssessments(filtered, storePath);
  return true;
}

export function computeRegistrySummary(records: AssessmentRecord[]): RegistrySummary {
  const byCondition: Record<TreeCondition, number> = {
    HEALTHY: 0,
    FAIR: 0,
    POOR: 0,
    CRITICAL: 0,
  };
  const byRisk: Record<RiskLevel, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
  };

  let verifiedCount = 0;
  let totalCompletenessPct = 0;

  for (const rec of records) {
    const cond = rec.pipeline.assessment.assigned_condition;
    const risk = rec.pipeline.assessment.preliminary_risk;
    byCondition[cond] = (byCondition[cond] ?? 0) + 1;
    byRisk[risk] = (byRisk[risk] ?? 0) + 1;

    if (rec.verification_status === "verified") {
      verifiedCount += 1;
    }

    const comp = rec.pipeline.validation.completeness;
    if (comp && comp.total_fields > 0) {
      totalCompletenessPct += Math.round((comp.supplied_fields.length / comp.total_fields) * 100);
    }
  }

  const total = records.length;
  return {
    total_inspections: total,
    verified_count: verifiedCount,
    pending_review_count: total - verifiedCount,
    high_risk_count: byRisk.HIGH,
    critical_condition_count: byCondition.CRITICAL,
    avg_completeness_pct: total > 0 ? Math.round(totalCompletenessPct / total) : 0,
    by_condition: byCondition,
    by_risk: byRisk,
  };
}

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  let str = String(value);
  // Prevent CSV formula injection when opened in Excel / Google Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRegistryToCsv(records: AssessmentRecord[]): string {
  const headers = [
    "Record ID",
    "Tree ID",
    "Species",
    "Site / Reserve",
    "Plot Code",
    "Coordinates",
    "Inspection Date",
    "Inspector",
    "Assigned Condition",
    "Preliminary Risk",
    "Follow-Up Priority",
    "Completeness (Supplied/14)",
    "Verification Status",
    "Verified By",
    "Verified At",
    "Synthesis Engine",
    "Created At",
  ];

  const rows = records.map((rec) => {
    const norm = rec.pipeline.validation.normalized;
    const comp = rec.pipeline.validation.completeness;
    return [
      rec.id,
      norm?.tree_id ?? "",
      norm?.taxonomy.scientific_name ?? "",
      norm?.site_name ?? "",
      norm?.plot_code ?? "",
      norm?.coordinates ?? "",
      norm?.inspection_date ?? "",
      norm?.inspector_status_label ?? "",
      rec.pipeline.assessment.assigned_condition,
      rec.pipeline.assessment.preliminary_risk,
      rec.pipeline.assessment.inspection_priority,
      comp ? `${comp.supplied_fields.length}/${comp.total_fields}` : "",
      rec.verification_status,
      rec.verified_by ?? "",
      rec.verified_at ?? "",
      rec.pipeline.synthesis.provider_used,
      rec.created_at,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
}
