import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { runMangroveCarePipeline, ValidationGateError } from "../pipeline.ts";
import { GUARDRAIL_SYSTEM_INSTRUCTION, validateInspectionInput } from "../schema.ts";

describe("MANGROVECARE 4-Layer Pipeline", () => {
  it("rejects missing required fields and invalid tree_id format in Completeness Gate", () => {
    const invalid = validateInspectionInput({
      tree_id: "BAD-1",
      species: "",
      tree_condition: "UNKNOWN",
    });

    assert.equal(invalid.valid, false);
    const fields = invalid.errors.map((e) => e.field);
    assert.ok(fields.includes("tree_id"));
    assert.ok(fields.includes("species"));
    assert.ok(fields.includes("tree_condition"));
    assert.ok(fields.includes("sub_systems"));
  });

  it("handles partial user inspection input with missing_fields guardrail and metadata defaults", async () => {
    const result = await runMangroveCarePipeline(
      {
        tree_id: "MNG-101",
        species: "Rhizophora apiculata",
        tree_condition: "FAIR",
        root_condition: "Partially exposed roots observed",
        leaf_condition: "Healthy",
        signs_of_erosion: "Soil erosion observed near the base of the tree",
      },
      { provider: "offline" }
    );

    assert.equal(result.validation.valid, true);
    assert.equal(result.validation.normalized?.tree_id, "MNG-101");
    assert.equal(result.validation.normalized?.taxonomy.scientific_name, "Rhizophora apiculata");
    assert.equal(result.validation.normalized?.taxonomy.local_name, "Bakau Minyak");
    assert.equal(result.validation.normalized?.inspection_date_auto_defaulted, true);
    assert.equal(result.validation.normalized?.inspector_status_label, "Unassigned");
    assert.equal(result.validation.completeness?.guardrail_instruction, GUARDRAIL_SYSTEM_INSTRUCTION);
    assert.ok(result.validation.completeness?.missing_fields.includes("height_m"));
    assert.ok(result.validation.completeness?.missing_fields.includes("trunk_diameter_cm"));

    assert.equal(result.assessment.assigned_condition, "FAIR");
    assert.equal(result.assessment.preliminary_risk, "MEDIUM");

    const md = result.markdown_report;
    assert.ok(md.includes("PRELIMINARY AI-GENERATED ASSESSMENT"));
    assert.ok(md.includes("### 1. Report Title"));
    assert.ok(md.includes("### 10. Conclusion"));
    assert.ok(md.includes("**Tree Height:** Not Recorded"));
    assert.ok(md.includes("**Trunk Diameter (DBH):** Not Recorded"));
    assert.ok(md.includes("**Inspector Name:** Unassigned"));
    assert.ok(md.includes("DISCLAIMER:"));
    assert.equal(result.synthesis.guardrail_audit.banner_present, true);
    assert.equal(result.synthesis.guardrail_audit.disclaimer_present, true);
    assert.equal(result.synthesis.guardrail_audit.unfabricated_missing_fields_verified, true);
    assert.equal(result.synthesis.guardrail_audit.epistemic_hedging_verified, true);
  });

  it("evaluates complete healthy user record as HEALTHY / LOW with slenderness ratio", async () => {
    const result = await runMangroveCarePipeline(
      {
        tree_id: "MNG-202",
        species: "Avicennia alba",
        height_m: 6.4,
        trunk_diameter_cm: 18.5,
        tree_condition: "HEALTHY",
        root_condition: "Dense intact pneumatophores across stable mudflat",
        leaf_condition: "Vigorous dark-green canopy, zero chlorosis",
        soil_condition: "Cohesive silty-clay sediment with active accretion",
        water_condition: "Clear incoming tidal flow, low turbidity",
        signs_of_erosion: false,
        physical_damage: false,
        observations: "Normal intertidal zonation.",
        inspection_date: "2026-12-05",
        inspector_name: "Field Officer A",
      },
      { provider: "offline" }
    );

    assert.equal(result.validation.completeness?.missing_fields.length, 0);
    assert.ok(result.validation.normalized?.slenderness_ratio !== null);
    assert.equal(result.assessment.assigned_condition, "HEALTHY");
    assert.equal(result.assessment.preliminary_risk, "LOW");
  });

  it("escalates compounding user-reported stressors to CRITICAL / HIGH risk", async () => {
    const result = await runMangroveCarePipeline(
      {
        tree_id: "MNG-303",
        species: "Rhizophora mucronata",
        height_m: 8.2,
        trunk_diameter_cm: 21.0,
        tree_condition: "POOR",
        root_condition: "Severe widespread root undermining with broken stilt arches",
        leaf_condition: "Moderate foliar yellowing and partial defoliation on seaward crown",
        soil_condition: "Active bank slumping and tidal washout",
        water_condition: "High turbidity ebb current with floating timber debris",
        signs_of_erosion: "Severe tidal scouring along channel edge",
        physical_damage: "Leaning 15 degrees seaward with bark lesions and boring holes",
        observations: "Imminent bank destabilization observed.",
        inspection_date: "2026-12-05",
        inspector_name: "Field Team B",
      },
      { provider: "offline" }
    );

    assert.equal(result.rules.condition_alignment, "escalated_by_rules");
    assert.equal(result.assessment.assigned_condition, "CRITICAL");
    assert.equal(result.assessment.preliminary_risk, "HIGH");
    assert.ok(result.validation.parsed_keywords.length >= 4);
  });

  it("throws ValidationGateError when pipeline receives invalid input", async () => {
    await assert.rejects(
      () =>
        runMangroveCarePipeline({
          tree_id: "",
          species: "Rhizophora apiculata",
          tree_condition: "FAIR",
          root_condition: "Healthy",
        }),
      ValidationGateError
    );
  });
});
