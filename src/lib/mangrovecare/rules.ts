import type {
  ActionRecommendation,
  CompletenessReport,
  NormalizedInspectionRecord,
  ParsedKeywordHit,
  PotentialRiskRow,
  RiskLevel,
  RuleEngineOutput,
  TreeCondition,
} from "./types.ts";

const CONDITION_RANK: Record<TreeCondition, number> = {
  HEALTHY: 0,
  FAIR: 1,
  POOR: 2,
  CRITICAL: 3,
};

function hasKeyword(hits: ParsedKeywordHit[], keywords: string[]): boolean {
  return hits.some((h) => keywords.includes(h.keyword));
}

function textContainsAny(value: string | boolean | null, terms: string[]): boolean {
  if (typeof value !== "string") return false;
  const lower = value.toLowerCase();
  return terms.some((t) => {
    const idx = lower.indexOf(t);
    if (idx === -1) return false;
    const prefix = lower.slice(Math.max(0, idx - 14), idx);
    if (/\b(no|zero|without|not|none)\s+$/.test(prefix)) {
      return false;
    }
    return true;
  });
}

function isFoliageHealthy(leafCondition: string | null): boolean {
  if (!leafCondition) return false;
  const lower = leafCondition.toLowerCase();
  return (
    (lower.includes("healthy") || lower.includes("vigorous") || lower.includes("intact")) &&
    !lower.includes("yellow") &&
    !lower.includes("defoliat") &&
    !lower.includes("wilt") &&
    !lower.includes("sparse")
  );
}

function isFoliageDegraded(leafCondition: string | null, hits: ParsedKeywordHit[]): boolean {
  return (
    textContainsAny(leafCondition, [
      "yellow",
      "chlorosis",
      "defoliat",
      "wilt",
      "sparse",
      "necrosis",
      "poor",
      "dieback",
    ]) || hits.some((h) => h.category === "canopy")
  );
}

export function runDeterministicRuleEngine(
  record: NormalizedInspectionRecord,
  completeness: CompletenessReport,
  hits: ParsedKeywordHit[]
): RuleEngineOutput {
  const foliageHealthy = isFoliageHealthy(record.leaf_condition);
  const foliageDegraded = isFoliageDegraded(record.leaf_condition, hits);

  const hasErosion =
    record.signs_of_erosion === true ||
    typeof record.signs_of_erosion === "string" ||
    hasKeyword(hits, ["scour", "erosion", "washout", "slump"]) ||
    textContainsAny(record.soil_condition, ["erosion", "scour", "washout", "unstable", "loss"]);

  const hasSevereRoot =
    textContainsAny(record.root_condition, ["severe", "widespread", "undermin", "collapse", "rot"]) ||
    hasKeyword(hits, ["undermining"]);

  const hasLocalizedRoot =
    hasSevereRoot ||
    textContainsAny(record.root_condition, ["partial", "exposed", "minor", "local"]) ||
    hasKeyword(hits, ["exposed"]);

  const hasSevereStructural =
    textContainsAny(record.physical_damage, ["severe", "leaning", "broken", "uproot", "crack"]) ||
    textContainsAny(record.observations, ["leaning", "imminent", "treefall", "uproot"]) ||
    hasKeyword(hits, ["leaning", "broken", "crack"]);

  const hasMinorStructuralOrPest =
    record.physical_damage === true ||
    (typeof record.physical_damage === "string" && !hasSevereStructural) ||
    hasKeyword(hits, ["lesion", "wound", "boring", "borer", "fungal"]);

  // 1. Evaluate Condition Classification per workflow.md Section 2
  let evaluatedCondition: TreeCondition = "HEALTHY";

  if (
    record.tree_condition === "CRITICAL" ||
    (hasSevereStructural && (hasSevereRoot || hasErosion)) ||
    (hasSevereRoot && foliageDegraded)
  ) {
    evaluatedCondition = "CRITICAL";
  } else if (
    (foliageDegraded && (hasErosion || hasLocalizedRoot || hasMinorStructuralOrPest || hasSevereStructural)) ||
    (hasSevereRoot && hasErosion) ||
    (hasMinorStructuralOrPest && hasErosion && hasLocalizedRoot)
  ) {
    evaluatedCondition = "POOR";
  } else if (hasErosion || hasLocalizedRoot || hasMinorStructuralOrPest || foliageDegraded) {
    evaluatedCondition = "FAIR";
  } else {
    evaluatedCondition = "HEALTHY";
  }

  // Respect higher severity if inspector explicitly reported POOR or CRITICAL
  const reportedRank = CONDITION_RANK[record.tree_condition];
  const evaluatedRank = CONDITION_RANK[evaluatedCondition];

  let conditionAlignment: RuleEngineOutput["condition_alignment"] = "aligned";
  let alignmentNote = `Field classification (${record.tree_condition}) aligns with deterministic rule evaluation.`;

  if (evaluatedRank > reportedRank) {
    conditionAlignment = "escalated_by_rules";
    alignmentNote = `Deterministic indicators support escalating from field-reported ${record.tree_condition} to ${evaluatedCondition} due to observed stressor combinations.`;
  } else if (reportedRank > evaluatedRank) {
    conditionAlignment = "advisory_mismatch";
    alignmentNote = `Inspector reported ${record.tree_condition}, whereas parsed textual indicators alone map to ${evaluatedCondition}. Retaining ${record.tree_condition} conservatively pending field verification.`;
    evaluatedCondition = record.tree_condition;
  }

  // 2. Preliminary Risk Matrix per workflow.md Section 2
  const compoundingStressorsCount = [
    hasErosion,
    hasLocalizedRoot || hasSevereRoot,
    hasSevereStructural || hasMinorStructuralOrPest,
    foliageDegraded,
  ].filter(Boolean).length;

  let preliminaryRisk: RiskLevel = "LOW";
  if (
    evaluatedCondition === "CRITICAL" ||
    (hasSevereRoot && hasErosion && (hasSevereStructural || compoundingStressorsCount >= 3)) ||
    (evaluatedCondition === "POOR" && compoundingStressorsCount >= 3)
  ) {
    preliminaryRisk = "HIGH";
  } else if (
    hasErosion ||
    evaluatedCondition === "FAIR" && (hasErosion || hasLocalizedRoot) ||
    evaluatedCondition === "POOR" ||
    compoundingStressorsCount >= 2
  ) {
    preliminaryRisk = "MEDIUM";
  } else {
    preliminaryRisk = "LOW";
  }

  const inspectionPriority =
    preliminaryRisk === "HIGH"
      ? "High (Urgent Field Verification Within 7–14 Days)"
      : preliminaryRisk === "MEDIUM"
        ? "Moderate (Scheduled Follow-Up Within 30–60 Days)"
        : "Low (Routine Annual Monitoring)";

  const reinspectionInterval =
    preliminaryRisk === "HIGH"
      ? "7 to 14 days (immediate post-storm or spring-tide inspection recommended)"
      : preliminaryRisk === "MEDIUM"
        ? "30 to 45 days (or immediately following severe storm surge or king tide events)"
        : "6 to 12 months (routine seasonal coastal monitoring)";

  // 3. Diagnostic Rationale (strictly grounded in observed / missing fields)
  const canopyLeafHealth = record.leaf_condition
    ? foliageHealthy
      ? `Foliage is reported as **${record.leaf_condition}**, indicating that active photosynthesis, nutrient uptake, and vascular water transport remain functional despite any localized substrate disturbance.`
      : `Foliage is reported as **${record.leaf_condition}**, signaling physiological stress that may reflect root-zone impairment, salinity fluctuation, or secondary canopy pressure.`
    : "Leaf / canopy condition was **Not Recorded during Field Inspection**, preventing direct assessment of photosynthetic vigor.";

  const rootSoilParts: string[] = [];
  if (record.root_condition) {
    rootSoilParts.push(`root condition noted as **${record.root_condition.toLowerCase()}**`);
  }
  if (record.soil_condition) {
    rootSoilParts.push(`soil substrate noted as **${record.soil_condition.toLowerCase()}**`);
  }
  if (typeof record.signs_of_erosion === "string") {
    rootSoilParts.push(`erosion indicator: **${record.signs_of_erosion.toLowerCase()}**`);
  } else if (record.signs_of_erosion === true) {
    rootSoilParts.push("**active signs of soil erosion** flagged");
  }

  const rootSoilStability =
    rootSoilParts.length > 0
      ? `While *${record.taxonomy.scientific_name}* exhibits ${record.taxonomy.root_architecture.toLowerCase()}, field findings (${rootSoilParts.join("; ")}) indicate ${
          hasErosion || hasLocalizedRoot
            ? "localized sediment scouring and substrate disturbance around the anchoring root zone."
            : "stable substrate anchorage within observed zones."
        }`
      : "Root and soil parameters were **Not Recorded during Field Inspection**, leaving substrate stability unverified.";

  const unassessedList: string[] = [];
  if (completeness.missing_fields.includes("trunk_diameter_cm") || completeness.missing_fields.includes("height_m")) {
    unassessedList.push("morphometric dimensions (height / DBH)");
  }
  if (completeness.missing_fields.includes("physical_damage")) {
    unassessedList.push("trunk integrity and physical wound presence");
  }
  if (completeness.missing_fields.includes("water_condition")) {
    unassessedList.push("surrounding water quality");
  }
  if (completeness.missing_fields.includes("soil_condition")) {
    unassessedList.push("detailed soil profile metrics");
  }

  const unassessedParameters =
    unassessedList.length > 0
      ? `${unassessedList.join(", ").replace(/^./, (c) => c.toUpperCase())} could not be evaluated due to unrecorded field metrics.`
      : "All core morphological, sub-system, and stressor metrics were recorded during field inspection.";

  // 4. Risk Explanation
  const riskExplanation =
    preliminaryRisk === "HIGH"
      ? "Compounding structural and environmental stressors (including root destabilization, active scouring, or canopy decline) pose an elevated near-term risk of uprooting, trunk failure, or specimen mortality without prompt intervention."
      : preliminaryRisk === "MEDIUM"
        ? foliageHealthy
          ? "The tree currently maintains a healthy canopy, reducing immediate mortality risk. However, localized soil erosion or root exposure represents an active environmental stressor. Without monitoring or minor shoreline stabilization, progressive tidal scouring could undermine root anchorage over subsequent spring tide cycles."
          : "Active localized stressors or partial physiological decline warrant scheduled follow-up within 30–60 days to verify whether substrate scouring or canopy stress is progressing across tidal cycles."
        : "No compounding active stressors were recorded during field inspection. Routine periodic monitoring is sufficient to track baseline coastal stability.";

  // 5. Potential Risks (Epistemic tagging: probabilistic language + anchored in field data)
  const potentialRisks: PotentialRiskRow[] = [];

  if (hasErosion) {
    potentialRisks.push({
      risk_factor: "Progressive Soil Erosion",
      potential_consequence:
        "Further loss of topsoil around the root plate may reduce mechanical anchorage and increase susceptibility to leaning or windthrow.",
      basis_in_field_data:
        typeof record.signs_of_erosion === "string"
          ? record.signs_of_erosion
          : record.soil_condition || "Signs of erosion flagged during field inspection",
    });
  }

  if (hasLocalizedRoot || hasSevereRoot) {
    potentialRisks.push({
      risk_factor: "Root Instability & Desiccation",
      potential_consequence:
        "Continued exposure of fine nutritive subterranean roots could impair nutrient absorption and expose root tissues to physical abrasion from floating debris.",
      basis_in_field_data: record.root_condition || "Root exposure noted in field observations",
    });
  }

  if (foliageDegraded) {
    potentialRisks.push({
      risk_factor: "Canopy Stress & Reduced Carbon Assimilation",
      potential_consequence:
        "Persistent foliar decline may reduce photosynthetic capacity and weaken physiological recovery following tidal or salinity disturbances.",
      basis_in_field_data: record.leaf_condition || "Foliar stress noted",
    });
  }

  if (hasSevereStructural || hasMinorStructuralOrPest) {
    potentialRisks.push({
      risk_factor: "Structural Compromise or Pest Progression",
      potential_consequence:
        "Trunk lesions, leaning, or boring activity could weaken vascular transport and increase susceptibility to storm snap or secondary fungal decay.",
      basis_in_field_data:
        typeof record.physical_damage === "string"
          ? record.physical_damage
          : record.observations || "Physical damage or stressor noted",
    });
  }

  if (
    completeness.missing_fields.includes("water_condition") ||
    completeness.missing_fields.includes("physical_damage") ||
    completeness.missing_fields.includes("observations")
  ) {
    potentialRisks.push({
      risk_factor: "Unverified Secondary Stressors",
      potential_consequence:
        "Potential impacts from tidal flooding depth, water salinity shifts, or early-stage trunk pests remain uncharacterized.",
      basis_in_field_data: "Unrecorded water, trunk, or pest fields",
    });
  }

  if (potentialRisks.length === 0) {
    potentialRisks.push({
      risk_factor: "Baseline Tidal Variability",
      potential_consequence:
        "Seasonal king tides or storm surges could introduce localized sediment shifts around otherwise intact root networks.",
      basis_in_field_data: "Current stable field baseline",
    });
  }

  // 6. Action Mapping (Every action tied directly to an observation or missing field)
  const recommendedActions: ActionRecommendation[] = [];

  if (preliminaryRisk === "HIGH") {
    recommendedActions.push({
      category: "Immediate Actions",
      observation_trigger: `Preliminary risk rated ${preliminaryRisk} (${evaluatedCondition})`,
      action:
        "Conduct urgent on-site structural verification by a qualified forestry officer, establish a safety exclusion perimeter, and assess urgent shoreline stabilization options.",
    });
  } else {
    recommendedActions.push({
      category: "Immediate Actions",
      observation_trigger: foliageHealthy
        ? `Canopy reported as ${record.leaf_condition}`
        : `Condition rated ${evaluatedCondition}`,
      action: foliageHealthy
        ? "No emergency structural intervention is required at this stage, as canopy health remains intact."
        : "Prioritize diagnostic field re-check within the recommended interval without premature pruning or invasive excavation.",
    });
  }

  if (hasErosion) {
    recommendedActions.push({
      category: "Soil Erosion Monitoring & Control",
      observation_trigger:
        typeof record.signs_of_erosion === "string"
          ? record.signs_of_erosion
          : record.soil_condition || "Soil erosion observed",
      action: `Establish fixed erosion marker pegs around ${record.tree_id} to measure vertical sediment loss across tidal cycles. If scouring continues, consider installing non-invasive, biodegradable coir log barriers or bamboo silt traps seaward of the root zone.`,
    });
  }

  if (hasLocalizedRoot || hasSevereRoot) {
    recommendedActions.push({
      category: "Root Condition Monitoring",
      observation_trigger: record.root_condition || "Exposed roots observed",
      action:
        "Photograph and document the current root-to-soil interface during follow-up visits to establish a baseline for root exposure progression.",
    });
  }

  if (foliageDegraded || hasMinorStructuralOrPest || hasSevereStructural) {
    recommendedActions.push({
      category: "Canopy & Pest Management",
      observation_trigger:
        [record.leaf_condition, typeof record.physical_damage === "string" ? record.physical_damage : null]
          .filter(Boolean)
          .join("; ") || "Stressor observations",
      action:
        "Inspect lower trunk bark, prop-root junctions, and foliage undersides for wood-boring insects, fungal fruiting bodies, or salinity scorch before prescribing targeted treatment.",
    });
  }

  recommendedActions.push({
    category: "Environmental Protection",
    observation_trigger: "Intertidal root and substrate sensitivity",
    action:
      "Restrict foot traffic, boat mooring, or physical disturbance within a 3-meter buffer zone around the root network to prevent soil compaction and mechanical root breakage.",
  });

  if (completeness.missing_fields.length > 0) {
    recommendedActions.push({
      category: "Data Gap Resolution",
      observation_trigger: `${completeness.missing_fields.length} unrecorded field(s) in Completeness Gate`,
      action:
        "Record missing baseline morphometrics (tree height, trunk diameter at breast height) and unassessed water, soil, or trunk observations during the next site visit.",
    });
  }

  const targetVerificationMetrics =
    hasErosion || hasLocalizedRoot
      ? "Measurement of sediment elevation change at erosion pins, full morphometric baseline logging, and visual inspection of lower trunk and root bark for boring organisms."
      : "Full morphometric baseline logging, root-to-substrate stability verification, and visual canopy/bark health check.";

  const conclusionSummary = `Specimen **${record.tree_id}** (*${record.taxonomy.scientific_name}*) is currently in **${evaluatedCondition}** condition with a **${preliminaryRisk}** preliminary risk rating. ${
    foliageHealthy
      ? "Vigorous leaf health confirms ongoing physiological resilience"
      : "Observed physiological or structural stressors warrant structured follow-up"
  }, ${
    hasErosion || hasLocalizedRoot
      ? "and localized soil erosion or root exposure requires targeted substrate monitoring and preventive buffer protection to prevent future structural destabilization."
      : "with routine preventive buffer protection recommended to maintain intertidal stability."
  }`;

  return {
    reported_condition: record.tree_condition,
    evaluated_condition: evaluatedCondition,
    condition_alignment: conditionAlignment,
    alignment_note: alignmentNote,
    preliminary_risk: preliminaryRisk,
    inspection_priority: inspectionPriority,
    reinspection_interval: reinspectionInterval,
    target_verification_metrics: targetVerificationMetrics,
    diagnostic_rationale: {
      canopy_leaf_health: canopyLeafHealth,
      root_soil_stability: rootSoilStability,
      unassessed_parameters: unassessedParameters,
    },
    risk_explanation: riskExplanation,
    potential_risks: potentialRisks,
    recommended_actions: recommendedActions,
    conclusion_summary: conclusionSummary,
  };
}
