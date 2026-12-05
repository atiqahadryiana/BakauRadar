import type {
  CompletenessReport,
  NormalizedInspectionRecord,
  SynthesizedAssessment,
} from "./types.ts";

function formatMissingOrValue(value: string | number | boolean | null, unit = ""): string {
  if (value === null || value === undefined || value === "") {
    return "Not Recorded";
  }
  if (typeof value === "boolean") {
    return value ? "Observed (Yes)" : "None Observed";
  }
  return unit ? `${value} ${unit}` : String(value);
}

function formatConditionTitleCase(condition: string): string {
  return condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase();
}

export function renderLockedMarkdownReport(
  record: NormalizedInspectionRecord,
  completeness: CompletenessReport,
  assessment: SynthesizedAssessment
): string {
  const headerBanner = [
    "> **PRELIMINARY AI-GENERATED ASSESSMENT**  ",
    "> **Document Status:** Automated Field Assessment — *Sign-off by a qualified environmental or forestry officer is required prior to executing physical interventions.*",
  ].join("\n");

  const slendernessLine =
    record.slenderness_ratio !== null
      ? `* **Structural Slenderness Ratio (H/D):** ${record.slenderness_ratio}\n`
      : "";

  const soilOrErosion = (() => {
    const parts: string[] = [];
    if (record.soil_condition) parts.push(record.soil_condition);
    if (typeof record.signs_of_erosion === "string") parts.push(record.signs_of_erosion);
    else if (record.signs_of_erosion === true) parts.push("Active signs of soil erosion observed");
    else if (record.signs_of_erosion === false) parts.push("No erosion observed");
    return parts.length > 0 ? parts.join("; ") : "Not Recorded";
  })();

  const riskRows = assessment.potential_risks
    .map(
      (r) =>
        `| **${r.risk_factor.replace(/\|/g, "/")}** | ${r.potential_consequence.replace(
          /\|/g,
          "/"
        )} | ${r.basis_in_field_data.replace(/\|/g, "/")} |`
    )
    .join("\n");

  const actionBullets = assessment.recommended_actions
    .map((a) => `* **${a.category}:** ${a.action}`)
    .join("\n");

  const inspectionDateLabel = record.inspection_date
    ? record.inspection_date_auto_defaulted
      ? `${record.inspection_date} (System Default)`
      : record.inspection_date
    : "Not Recorded";

  const inspectorLabel = record.inspector_name ? record.inspector_name : record.inspector_status_label;

  const siteLines = [
    record.site_name ? `* **Site / Mangrove Reserve:** ${record.site_name}\n` : "",
    record.plot_code ? `* **Plot / Transect Code:** ${record.plot_code}\n` : "",
    record.coordinates ? `* **GPS Coordinates:** ${record.coordinates}\n` : "",
  ].join("");

  return [
    headerBanner,
    "",
    "### 1. Report Title",
    `**BakauRadar Preliminary Mangrove Tree Inspection and Risk Assessment Report — Specimen ${record.tree_id}**`,
    "",
    "### 2. Tree Identification",
    `* **Tree ID:** ${record.tree_id}`,
    `${siteLines}* **Inspection Date:** ${inspectionDateLabel}`,
    `* **Inspector Name:** ${inspectorLabel}`,
    `* **Tree Height:** ${formatMissingOrValue(record.height_m, "m")}`,
    `* **Trunk Diameter (DBH):** ${formatMissingOrValue(record.trunk_diameter_cm, "cm")}`,
    `${slendernessLine}* **Data Completeness Status:** ${completeness.completeness_summary}`,
    "",
    "### 3. Species Information",
    `* **Scientific Name:** *${record.taxonomy.scientific_name}*`,
    `* **Common Name:** ${record.taxonomy.common_name} (*${record.taxonomy.local_name}*)`,
    `* **Ecological Profile:** ${record.taxonomy.ecological_profile}`,
    "",
    "### 4. Inspection Findings",
    "Only observations explicitly submitted during data collection are recorded below:",
    `* **Overall Reported Condition:** ${formatConditionTitleCase(record.tree_condition)}`,
    `* **Root Condition:** ${formatMissingOrValue(record.root_condition)}`,
    `* **Soil Condition / Erosion Signs:** ${soilOrErosion}`,
    `* **Leaf / Canopy Condition:** ${formatMissingOrValue(record.leaf_condition)}`,
    `* **Trunk & Physical Damage:** ${formatMissingOrValue(record.physical_damage)}`,
    `* **Water Condition:** ${formatMissingOrValue(record.water_condition)}`,
    `* **Additional Field Observations:** ${record.observations ? record.observations : "None supplied"}`,
    "",
    "### 5. Tree Condition Assessment",
    `* **Assigned Condition Classification:** **${assessment.assigned_condition}**`,
    "* **Diagnostic Rationale:**",
    `  * **Canopy & Leaf Health:** ${assessment.diagnostic_rationale.canopy_leaf_health}`,
    `  * **Root & Soil Stability:** ${assessment.diagnostic_rationale.root_soil_stability}`,
    `  * **Unassessed Parameters:** ${assessment.diagnostic_rationale.unassessed_parameters}`,
    "",
    "### 6. Preliminary Risk Assessment",
    `* **Preliminary Risk Classification:** **${assessment.preliminary_risk}**`,
    `* **Inspection Priority:** **${assessment.inspection_priority}**`,
    `* **Risk Explanation:** ${assessment.risk_explanation}`,
    "",
    "### 7. Potential Risks",
    "*Note: The following factors represent projected environmental vulnerabilities based on current observations, not confirmed structural damage.*",
    "",
    "| Risk Factor | Potential Environmental Consequence | Basis in Field Data |",
    "| :--- | :--- | :--- |",
    riskRows,
    "",
    "### 8. Recommended Management Actions",
    actionBullets,
    "",
    "### 9. Follow-up Inspection Schedule",
    `* **Recommended Re-Inspection Interval:** **${assessment.reinspection_interval}**`,
    `* **Target Verification Metrics:** ${assessment.target_verification_metrics}`,
    "",
    "### 10. Conclusion",
    assessment.conclusion,
    "",
    "---",
    "",
    "> **DISCLAIMER:** *This report is a PRELIMINARY AI-GENERATED ASSESSMENT generated from user-supplied field inspection inputs. On-site verification and formal sign-off by a certified environmental or forestry officer are mandatory before undertaking physical remediation or regulatory actions.*",
  ].join("\n");
}
