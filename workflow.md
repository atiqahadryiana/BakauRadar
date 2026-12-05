# MANGROVECARE – AI Mangrove Inspection and Preliminary Risk Assessment Flow

---

## Part 1: System Architecture & Workflow Blueprint

To build **MANGROVECARE** as a functional academic prototype, structure the system into four modular layers: **Data Ingestion & Schema Validation**, **Deterministic Rule & Logic Engine**, **AI Diagnostic Synthesis**, and **Report Templating**.

### 1. Input Schema & Completeness Gate (Steps 1 & 2)
Define a strict JSON data schema separating **Mandatory Core Fields** (required to run the assessment) from **Extended Diagnostic Fields** (optional for preliminary runs, flagged if omitted).

| Field Category | Field Name | Data Type | Validation & Fallback Rule |
| :--- | :--- | :--- | :--- |
| **Identification** | `tree_id` | String (Required) | Reject if empty; enforce format (e.g., `MNG-XXX`). |
| **Identification** | `species` | Enum / String (Required) | Map to regional mangrove taxonomy database (e.g., *Rhizophora*, *Avicennia*). |
| **Morphometrics** | `height_m`, `trunk_diameter_cm` | Float (Optional) | If omitted, log as `"Not Recorded"` and skip biomass/structural slenderness ratios. |
| **Health Status** | `tree_condition` | Enum (Required) | Must map to `HEALTHY`, `FAIR`, `POOR`, or `CRITICAL`. |
| **Sub-Systems** | `root_condition`, `leaf_condition`, `soil_condition`, `water_condition` | String / Enum | Require at least one sub-system observation; flag unrecorded fields explicitly. |
| **Stressors** | `signs_of_erosion`, `physical_damage`, `observations` | Text / Boolean | Parse keywords (e.g., *"exposed"*, *"scour"*, *"boring"*) without extrapolating severity. |
| **Metadata** | `inspection_date`, `inspector_name` | Date / String | Default date to system timestamp if omitted; flag inspector as `"Unassigned"`. |

**Guardrail Logic:** Before invoking the LLM, a validation script checks which fields are `null`. It injects a strict `"missing_fields"` array into the AI prompt with the system instruction: *"Any field listed in `missing_fields` must be reported verbatim as 'Not Recorded during Field Inspection'. Do not estimate, infer, or fabricate values."*

---

### 2. Analytical & Risk Scoring Matrix (Steps 3 & 4)
Combine deterministic threshold rules with LLM environmental reasoning so the prototype produces consistent, defensible classifications for an academic evaluation.

* **Condition Classification Logic:**
  * **HEALTHY:** Intact canopy, stable substrate, typical prop root architecture, zero structural damage.
  * **FAIR:** Localized stressor present (e.g., minor soil scour or partial root exposure) while canopy/foliage remains vigorous and functional.
  * **POOR:** Multi-system degradation (e.g., foliar yellowing/defoliation paired with active substrate loss or trunk lesions).
  * **CRITICAL:** Severe structural compromise, widespread root undermining, or imminent treefall hazard.
* **Preliminary Risk Matrix:** Evaluate likelihood and potential impact based strictly on observed stressors:
  * **LOW:** Isolated, static minor observation; routine annual monitoring sufficient.
  * **MEDIUM:** Active environmental stressor (such as localized erosion) that could destabilize anchorage if unmanaged over subsequent tidal cycles.
  * **HIGH:** Compounding stressors (e.g., severe root exposure + active tidal scouring + leaning trunk) posing immediate risk of uprooting or mortality.

---

### 3. Prompt Orchestration & Hallucination Controls (Steps 5 & 6)
Structure the AI generation step using a locked Markdown template with explicit guardrails:
1. **Epistemic Tagging:** Distinguish **Confirmed Field Observations** (user input) from **Potential Risks** (probabilistic environmental projections using qualified language such as *"may lead to"* or *"could increase susceptibility"*).
2. **Action Mapping:** Tie every management recommendation directly to an identified observation (e.g., *Soil erosion near tree* $\rightarrow$ *Install biodegradable coir logs or bamboo silt traps*).
3. **Mandatory Compliance Banner:** Automatically prepend and append the `PRELIMINARY AI-GENERATED ASSESSMENT` header and field verification disclaimer to every generated document.
