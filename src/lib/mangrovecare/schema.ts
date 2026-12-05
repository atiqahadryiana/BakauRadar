import { resolveMangroveSpecies } from "./taxonomy.ts";
import type {
  CanonicalFieldName,
  CompletenessReport,
  NormalizedInspectionRecord,
  ParsedKeywordHit,
  RawInspectionInput,
  TreeCondition,
  ValidationResult,
} from "./types.ts";

export const CANONICAL_FIELDS: CanonicalFieldName[] = [
  "tree_id",
  "species",
  "height_m",
  "trunk_diameter_cm",
  "tree_condition",
  "root_condition",
  "leaf_condition",
  "soil_condition",
  "water_condition",
  "signs_of_erosion",
  "physical_damage",
  "observations",
  "inspection_date",
  "inspector_name",
];

const VALID_CONDITIONS = new Set<TreeCondition>(["HEALTHY", "FAIR", "POOR", "CRITICAL"]);

const KEYWORD_DICTIONARY: Array<{
  keyword: string;
  category: ParsedKeywordHit["category"];
}> = [
  { keyword: "exposed", category: "root" },
  { keyword: "undermining", category: "root" },
  { keyword: "stilt", category: "root" },
  { keyword: "pneumatophore", category: "root" },
  { keyword: "scour", category: "erosion" },
  { keyword: "erosion", category: "erosion" },
  { keyword: "washout", category: "erosion" },
  { keyword: "slump", category: "erosion" },
  { keyword: "yellowing", category: "canopy" },
  { keyword: "chlorosis", category: "canopy" },
  { keyword: "defoliation", category: "canopy" },
  { keyword: "wilting", category: "canopy" },
  { keyword: "sparse", category: "canopy" },
  { keyword: "leaning", category: "structural" },
  { keyword: "crack", category: "structural" },
  { keyword: "broken", category: "structural" },
  { keyword: "lesion", category: "structural" },
  { keyword: "wound", category: "structural" },
  { keyword: "boring", category: "pest_disease" },
  { keyword: "borer", category: "pest_disease" },
  { keyword: "fungal", category: "pest_disease" },
  { keyword: "rot", category: "pest_disease" },
  { keyword: "turbid", category: "hydrology" },
  { keyword: "oil", category: "hydrology" },
  { keyword: "debris", category: "hydrology" },
  { keyword: "stagnant", category: "hydrology" },
];

export const GUARDRAIL_SYSTEM_INSTRUCTION =
  "Any field listed in `missing_fields` must be reported verbatim as 'Not Recorded during Field Inspection'. Do not estimate, infer, or fabricate values.";

function cleanString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return String(value).trim() || null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower === "null" || lower === "not recorded" || lower === "n/a") {
    return null;
  }
  return trimmed;
}

function parseOptionalFloat(
  value: number | string | null | undefined,
  fieldName: string,
  errors: Array<{ field: string; message: string }>
): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(num) || num <= 0) {
    errors.push({
      field: fieldName,
      message: `${fieldName} must be a positive number when supplied.`,
    });
    return null;
  }
  return Number(num.toFixed(2));
}

function normalizeStressorValue(value: boolean | string | null | undefined): boolean | string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value;
  const cleaned = cleanString(value);
  if (!cleaned) return null;
  if (cleaned.toLowerCase() === "true") return true;
  if (cleaned.toLowerCase() === "false") return false;
  return cleaned;
}

function extractKeywordHits(record: NormalizedInspectionRecord): ParsedKeywordHit[] {
  const hits: ParsedKeywordHit[] = [];
  const textFields: Array<{ field: CanonicalFieldName; value: string | boolean | null }> = [
    { field: "root_condition", value: record.root_condition },
    { field: "leaf_condition", value: record.leaf_condition },
    { field: "soil_condition", value: record.soil_condition },
    { field: "water_condition", value: record.water_condition },
    { field: "signs_of_erosion", value: record.signs_of_erosion },
    { field: "physical_damage", value: record.physical_damage },
    { field: "observations", value: record.observations },
  ];

  for (const item of textFields) {
    if (typeof item.value !== "string") continue;
    const lower = item.value.toLowerCase();
    for (const entry of KEYWORD_DICTIONARY) {
      const idx = lower.indexOf(entry.keyword);
      if (idx !== -1) {
        const prefix = lower.slice(Math.max(0, idx - 14), idx);
        if (/\b(no|zero|without|not|none)\s+$/.test(prefix)) {
          continue;
        }
        hits.push({
          keyword: entry.keyword,
          category: entry.category,
          source_field: item.field,
          excerpt: item.value,
        });
      }
    }
  }

  return hits;
}

export function validateInspectionInput(input: RawInspectionInput): ValidationResult {
  const errors: Array<{ field: string; message: string }> = [];
  const warnings: string[] = [];

  // 1. tree_id (Required, format MNG-XXX)
  const rawTreeId = cleanString(input.tree_id);
  let treeId = "";
  if (!rawTreeId) {
    errors.push({
      field: "tree_id",
      message: "Tree ID is required and cannot be empty (expected format: MNG-XXX).",
    });
  } else if (!/^MNG-\d{3,}$/i.test(rawTreeId)) {
    errors.push({
      field: "tree_id",
      message: `Tree ID "${rawTreeId}" does not match required format MNG-XXX (e.g., MNG-001).`,
    });
  } else {
    treeId = rawTreeId.toUpperCase();
  }

  // 2. species (Required)
  const rawSpecies = cleanString(input.species);
  if (!rawSpecies) {
    errors.push({
      field: "species",
      message: "Species is required (e.g., Rhizophora apiculata or Avicennia alba).",
    });
  }

  // 3. tree_condition (Required Enum)
  const rawCondition = cleanString(input.tree_condition)?.toUpperCase() as TreeCondition | undefined;
  if (!rawCondition) {
    errors.push({
      field: "tree_condition",
      message: "Overall tree_condition is required (HEALTHY, FAIR, POOR, or CRITICAL).",
    });
  } else if (!VALID_CONDITIONS.has(rawCondition)) {
    errors.push({
      field: "tree_condition",
      message: `Invalid tree_condition "${rawCondition}". Must be HEALTHY, FAIR, POOR, or CRITICAL.`,
    });
  }

  // 4. Morphometrics (Optional Floats)
  const heightM = parseOptionalFloat(input.height_m, "height_m", errors);
  const trunkDiameterCm = parseOptionalFloat(input.trunk_diameter_cm, "trunk_diameter_cm", errors);

  if (heightM === null || trunkDiameterCm === null) {
    warnings.push(
      "Morphometric dimensions incomplete: biomass estimation and structural slenderness ratio (H/D) are skipped."
    );
  }

  // 5. Sub-Systems (Require at least one sub-system observation)
  const rootCondition = cleanString(input.root_condition);
  const leafCondition = cleanString(input.leaf_condition);
  const soilCondition = cleanString(input.soil_condition);
  const waterCondition = cleanString(input.water_condition);

  const hasSubSystem = Boolean(rootCondition || leafCondition || soilCondition || waterCondition);
  if (!hasSubSystem) {
    errors.push({
      field: "sub_systems",
      message:
        "At least one sub-system observation is required (root_condition, leaf_condition, soil_condition, or water_condition).",
    });
  }

  // 6. Stressors
  const signsOfErosion = normalizeStressorValue(input.signs_of_erosion);
  const physicalDamage = normalizeStressorValue(input.physical_damage);
  const observations = cleanString(input.observations);

  // 7. Metadata (Part 1: default date to system timestamp if omitted; flag inspector as "Unassigned")
  const rawInspectionDate = cleanString(input.inspection_date);
  let inspectionDate: string | null = rawInspectionDate;
  let inspectionDateAutoDefaulted = false;

  if (!inspectionDate) {
    inspectionDate = new Date().toISOString().slice(0, 10);
    inspectionDateAutoDefaulted = true;
    warnings.push(`inspection_date was omitted and defaulted to system date (${inspectionDate}).`);
  }

  const inspectorName = cleanString(input.inspector_name);
  const inspectorStatusLabel = inspectorName ? inspectorName : "Unassigned";

  if (!inspectorName) {
    warnings.push(`inspector_name was omitted and flagged as "${inspectorStatusLabel}".`);
  }

  const siteName = cleanString(input.site_name);
  const plotCode = cleanString(input.plot_code);
  const coordinates = cleanString(input.coordinates);

  if (errors.length > 0 || !rawSpecies || !rawCondition) {
    return {
      valid: false,
      errors,
      warnings,
      normalized: null,
      completeness: null,
      parsed_keywords: [],
    };
  }

  const taxonomy = resolveMangroveSpecies(rawSpecies);
  if (taxonomy.match_status === "unverified_custom") {
    warnings.push(
      `Species "${rawSpecies}" did not match an entry in the regional mangrove taxonomy database.`
    );
  }

  const slendernessRatio =
    heightM !== null && trunkDiameterCm !== null
      ? Number((heightM / (trunkDiameterCm / 100)).toFixed(2))
      : null;

  const normalized: NormalizedInspectionRecord = {
    tree_id: treeId,
    species_input: rawSpecies,
    taxonomy,
    height_m: heightM,
    trunk_diameter_cm: trunkDiameterCm,
    slenderness_ratio: slendernessRatio,
    tree_condition: rawCondition,
    root_condition: rootCondition,
    leaf_condition: leafCondition,
    soil_condition: soilCondition,
    water_condition: waterCondition,
    signs_of_erosion: signsOfErosion,
    physical_damage: physicalDamage,
    observations,
    inspection_date: inspectionDate,
    inspection_date_auto_defaulted: inspectionDateAutoDefaulted,
    inspector_name: inspectorName,
    inspector_status_label: inspectorStatusLabel,
    site_name: siteName,
    plot_code: plotCode,
    coordinates,
  };

  // Determine supplied vs missing across all 14 canonical fields.
  // Note: When inspection_date was auto-defaulted, it is still tracked as originally omitted in missing_fields
  // if strict check, OR we inspect raw input presence for accurate Completeness Gate reporting.
  const presenceMap: Record<CanonicalFieldName, boolean> = {
    tree_id: Boolean(treeId),
    species: Boolean(rawSpecies),
    height_m: heightM !== null,
    trunk_diameter_cm: trunkDiameterCm !== null,
    tree_condition: Boolean(rawCondition),
    root_condition: rootCondition !== null,
    leaf_condition: leafCondition !== null,
    soil_condition: soilCondition !== null,
    water_condition: waterCondition !== null,
    signs_of_erosion: signsOfErosion !== null,
    physical_damage: physicalDamage !== null,
    observations: observations !== null,
    inspection_date: rawInspectionDate !== null,
    inspector_name: inspectorName !== null,
  };

  const suppliedFields = CANONICAL_FIELDS.filter((f) => presenceMap[f]);
  const missingFields = CANONICAL_FIELDS.filter((f) => !presenceMap[f]);

  const completenessStatus: CompletenessReport["completeness_status"] =
    missingFields.length === 0
      ? "Complete Record"
      : suppliedFields.length <= 5
        ? "Partial Record"
        : "Partial Record";

  const completenessSummary =
    missingFields.length === 0
      ? `Complete Record (All ${CANONICAL_FIELDS.length} inspection parameters supplied).`
      : `${completenessStatus} (${suppliedFields.length} parameters supplied; ${missingFields.length} morphological, environmental, and metadata parameters unrecorded).`;

  const completeness: CompletenessReport = {
    total_fields: CANONICAL_FIELDS.length,
    supplied_fields: suppliedFields,
    missing_fields: missingFields,
    completeness_status: completenessStatus,
    completeness_summary: completenessSummary,
    guardrail_instruction: GUARDRAIL_SYSTEM_INSTRUCTION,
  };

  const parsedKeywords = extractKeywordHits(normalized);

  return {
    valid: true,
    errors: [],
    warnings,
    normalized,
    completeness,
    parsed_keywords: parsedKeywords,
  };
}
