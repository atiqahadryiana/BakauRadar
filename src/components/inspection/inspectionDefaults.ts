import type { RawInspectionInput, TreeCondition } from "@/lib/mangrovecare/types";

export const CONDITION_OPTIONS: TreeCondition[] = ["HEALTHY", "FAIR", "POOR", "CRITICAL"];

// Realistic sample records for quick demo/testing — one per condition tier.
// inspection_date is filled with today's date at load time.
export const SAMPLE_RECORDS: Record<TreeCondition, Omit<RawInspectionInput, "inspection_date">> = {
  HEALTHY: {
    tree_id: "MNG-101",
    species: "Rhizophora apiculata",
    height_m: 14,
    trunk_diameter_cm: 18,
    tree_condition: "HEALTHY",
    root_condition: "Dense, well-anchored prop roots with no visible damage",
    leaf_condition: "Full canopy, deep green foliage, no discoloration",
    soil_condition: "Firm, well-aerated substrate with normal tidal flushing",
    water_condition: "Clear, normal salinity, regular tidal exchange",
    signs_of_erosion: "None observed",
    physical_damage: "None observed",
    observations: "Vigorous growth with new leaf flushes; no pest or disease indicators.",
    inspector_name: "Ahmad Zulkifli",
    site_name: "Matang Mangrove Forest Reserve",
    plot_code: "T1-P3",
    coordinates: "4.83000, 100.63000",
  },
  FAIR: {
    tree_id: "MNG-204",
    species: "Avicennia marina",
    height_m: 9,
    trunk_diameter_cm: 11,
    tree_condition: "FAIR",
    root_condition: "Partially exposed pneumatophores, moderate sediment loss",
    leaf_condition: "Some yellowing on lower leaves, overall canopy intact",
    soil_condition: "Slightly compacted, minor salinity buildup",
    water_condition: "Slightly turbid, intermittent tidal flow",
    signs_of_erosion: "Minor erosion near base",
    physical_damage: "Small broken branch, non-structural",
    observations: "Growth appears slowed compared to adjacent trees; recommend monitoring.",
    inspector_name: "Siti Nurhaliza",
    site_name: "Kuala Selangor Nature Park Mangrove",
    plot_code: "T2-P7",
    coordinates: "3.35000, 101.25000",
  },
  POOR: {
    tree_id: "MNG-317",
    species: "Sonneratia alba",
    height_m: 6,
    trunk_diameter_cm: 9,
    tree_condition: "POOR",
    root_condition: "Significant root exposure, multiple broken prop roots",
    leaf_condition: "Widespread yellowing and leaf drop, sparse canopy",
    soil_condition: "Eroded substrate, visible scouring around base",
    water_condition: "Stagnant, elevated turbidity, poor circulation",
    signs_of_erosion: "Active erosion exposing root collar",
    physical_damage: "Trunk lean, bark damage on windward side",
    observations: "Tree showing signs of structural stress; possible storm surge impact.",
    inspector_name: "Lim Wei Ming",
    site_name: "Pulau Kukup National Park",
    plot_code: "T3-P2",
    coordinates: "1.32000, 103.44000",
  },
  CRITICAL: {
    tree_id: "MNG-452",
    species: "Rhizophora mucronata",
    height_m: 4,
    trunk_diameter_cm: 7,
    tree_condition: "CRITICAL",
    root_condition: "Severely exposed and broken root system, tree destabilized",
    leaf_condition: "Near-total canopy loss, remaining leaves necrotic",
    soil_condition: "Heavy erosion, substrate washed away at base",
    water_condition: "Black, anoxic water with strong odor",
    signs_of_erosion: "Severe scouring, root collar fully exposed",
    physical_damage: "Trunk split, major structural failure risk",
    observations: "Tree at imminent risk of toppling; urgent intervention required.",
    inspector_name: "Nur Aisyah",
    site_name: "Sungai Pulai Ramsar Mangrove",
    plot_code: "T4-P5",
    coordinates: "1.44000, 103.62000",
  },
};

export const EMPTY_FORM: RawInspectionInput = {
  tree_id: "",
  species: "",
  height_m: null,
  trunk_diameter_cm: null,
  tree_condition: "",
  root_condition: "",
  leaf_condition: "",
  soil_condition: "",
  water_condition: "",
  signs_of_erosion: "",
  physical_damage: "",
  observations: "",
  inspection_date: "",
  inspector_name: "",
  site_name: "",
  plot_code: "",
  coordinates: "",
};

export function semanticConditionBadge(condition: TreeCondition): {
  bg: string;
  text: string;
  border: string;
} {
  switch (condition) {
    case "HEALTHY":
      return { bg: "#D1FAE5", text: "#065F46", border: "#10B981" };
    case "FAIR":
      return { bg: "#FEF3C7", text: "#92400E", border: "#F59E0B" };
    case "POOR":
    case "CRITICAL":
      return { bg: "#FEE2E2", text: "#991B1B", border: "#EF4444" };
  }
}

function isFieldFilled(val: unknown): boolean {
  if (val === null || val === undefined) return false;
  if (typeof val === "boolean") return true;
  if (typeof val === "number") return Number.isFinite(val) && val > 0;
  if (typeof val === "string") {
    const trimmed = val.trim().toLowerCase();
    return trimmed !== "" && trimmed !== "null" && trimmed !== "not recorded" && trimmed !== "n/a";
  }
  return false;
}

export function computeLiveCompleteness(data: RawInspectionInput): {
  supplied: number;
  total: number;
  label: string;
} {
  const fields: Array<keyof RawInspectionInput> = [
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
  const supplied = fields.filter((f) => isFieldFilled(data[f])).length;
  const status = supplied === 14 ? "Complete Record" : "Partial Record";
  return {
    supplied,
    total: 14,
    label: `${supplied}/14 Fields Supplied — ${status}`,
  };
}
