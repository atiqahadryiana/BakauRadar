export type TreeCondition = "HEALTHY" | "FAIR" | "POOR" | "CRITICAL";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type SynthesisProvider = "auto" | "offline" | "gemini" | "openai" | "groq";

export type CanonicalFieldName =
  | "tree_id"
  | "species"
  | "height_m"
  | "trunk_diameter_cm"
  | "tree_condition"
  | "root_condition"
  | "leaf_condition"
  | "soil_condition"
  | "water_condition"
  | "signs_of_erosion"
  | "physical_damage"
  | "observations"
  | "inspection_date"
  | "inspector_name";

export interface RawInspectionInput {
  tree_id?: string | null;
  species?: string | null;
  height_m?: number | string | null;
  trunk_diameter_cm?: number | string | null;
  tree_condition?: string | null;
  root_condition?: string | null;
  leaf_condition?: string | null;
  soil_condition?: string | null;
  water_condition?: string | null;
  signs_of_erosion?: boolean | string | null;
  physical_damage?: boolean | string | null;
  observations?: string | null;
  inspection_date?: string | null;
  inspector_name?: string | null;
  /** Optional commercial site & geospatial context */
  site_name?: string | null;
  plot_code?: string | null;
  coordinates?: string | null;
}

export interface TaxonomyProfile {
  scientific_name: string;
  genus: string;
  common_name: string;
  local_name: string;
  root_architecture: string;
  ecological_profile: string;
  match_status: "exact" | "alias" | "genus_fallback" | "unverified_custom";
}

export interface ParsedKeywordHit {
  keyword: string;
  category: "root" | "erosion" | "canopy" | "structural" | "pest_disease" | "hydrology";
  source_field: CanonicalFieldName;
  excerpt: string;
}

export interface NormalizedInspectionRecord {
  tree_id: string;
  species_input: string;
  taxonomy: TaxonomyProfile;
  height_m: number | null;
  trunk_diameter_cm: number | null;
  slenderness_ratio: number | null;
  tree_condition: TreeCondition;
  root_condition: string | null;
  leaf_condition: string | null;
  soil_condition: string | null;
  water_condition: string | null;
  signs_of_erosion: boolean | string | null;
  physical_damage: boolean | string | null;
  observations: string | null;
  inspection_date: string | null;
  inspection_date_auto_defaulted: boolean;
  inspector_name: string | null;
  inspector_status_label: string;
  site_name: string | null;
  plot_code: string | null;
  coordinates: string | null;
}

export interface CompletenessReport {
  total_fields: number;
  supplied_fields: CanonicalFieldName[];
  missing_fields: CanonicalFieldName[];
  completeness_status: "Complete Record" | "Partial Record" | "Minimal Core Record";
  completeness_summary: string;
  /**
   * Verbatim system instruction injected into the AI prompt per workflow.md
   */
  guardrail_instruction: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Array<{ field: string; message: string }>;
  warnings: string[];
  normalized: NormalizedInspectionRecord | null;
  completeness: CompletenessReport | null;
  parsed_keywords: ParsedKeywordHit[];
}

export interface ActionRecommendation {
  category:
    | "Immediate Actions"
    | "Soil Erosion Monitoring & Control"
    | "Root Condition Monitoring"
    | "Canopy & Pest Management"
    | "Environmental Protection"
    | "Data Gap Resolution";
  observation_trigger: string;
  action: string;
}

export interface PotentialRiskRow {
  risk_factor: string;
  potential_consequence: string;
  basis_in_field_data: string;
}

export interface RuleEngineOutput {
  reported_condition: TreeCondition;
  evaluated_condition: TreeCondition;
  condition_alignment: "aligned" | "escalated_by_rules" | "advisory_mismatch";
  alignment_note: string;
  preliminary_risk: RiskLevel;
  inspection_priority: string;
  reinspection_interval: string;
  target_verification_metrics: string;
  diagnostic_rationale: {
    canopy_leaf_health: string;
    root_soil_stability: string;
    unassessed_parameters: string;
  };
  risk_explanation: string;
  potential_risks: PotentialRiskRow[];
  recommended_actions: ActionRecommendation[];
  conclusion_summary: string;
}

export interface SynthesizedAssessment {
  assigned_condition: TreeCondition;
  preliminary_risk: RiskLevel;
  inspection_priority: string;
  diagnostic_rationale: {
    canopy_leaf_health: string;
    root_soil_stability: string;
    unassessed_parameters: string;
  };
  risk_explanation: string;
  potential_risks: PotentialRiskRow[];
  recommended_actions: ActionRecommendation[];
  reinspection_interval: string;
  target_verification_metrics: string;
  conclusion: string;
}

export interface GuardrailAudit {
  banner_present: boolean;
  disclaimer_present: boolean;
  missing_fields_count: number;
  unfabricated_missing_fields_verified: boolean;
  epistemic_hedging_verified: boolean;
  notes: string[];
}

export interface SynthesisMetadata {
  provider_requested: SynthesisProvider;
  provider_used: "offline-deterministic" | "gemini" | "openai" | "groq";
  model_used: string;
  fallback_reason?: string;
  prompt_system_instruction: string;
  prompt_user_payload: string;
  guardrail_audit: GuardrailAudit;
}

export interface AssessmentPipelineResponse {
  validation: ValidationResult;
  rules: RuleEngineOutput;
  synthesis: SynthesisMetadata;
  assessment: SynthesizedAssessment;
  markdown_report: string;
}

export type VerificationStatus = "pending_review" | "verified";

export interface AssessmentRecord {
  id: string;
  created_at: string;
  updated_at: string;
  verification_status: VerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  verification_notes: string | null;
  raw_input: RawInspectionInput;
  pipeline: AssessmentPipelineResponse;
}

export interface RegistrySummary {
  total_inspections: number;
  verified_count: number;
  pending_review_count: number;
  high_risk_count: number;
  critical_condition_count: number;
  avg_completeness_pct: number;
  by_condition: Record<TreeCondition, number>;
  by_risk: Record<RiskLevel, number>;
}
