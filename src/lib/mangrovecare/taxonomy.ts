import type { TaxonomyProfile } from "./types.ts";

interface TaxonomyEntry {
  scientific_name: string;
  genus: string;
  common_name: string;
  local_name: string;
  root_architecture: string;
  ecological_profile: string;
  aliases: string[];
}

export const MANGROVE_TAXONOMY_DB: TaxonomyEntry[] = [
  {
    scientific_name: "Rhizophora apiculata",
    genus: "Rhizophora",
    common_name: "Tall-Stilt Mangrove",
    local_name: "Bakau Minyak",
    root_architecture: "Extensive arching aerial stilt (prop) roots",
    ecological_profile:
      "A dominant mid-to-low intertidal mangrove species characterized by extensive, arching aerial stilt roots that attenuate wave energy, trap coastal sediment, and stabilize soft estuarine mudflats.",
    aliases: [
      "rhizophora apiculata",
      "r. apiculata",
      "bakau minyak",
      "tall-stilt mangrove",
      "tall stilt mangrove",
      "minyak",
    ],
  },
  {
    scientific_name: "Rhizophora mucronata",
    genus: "Rhizophora",
    common_name: "Loop-Root Mangrove",
    local_name: "Bakau Kurap",
    root_architecture: "Dense branching prop and stilt roots with broad leaf mucronate tips",
    ecological_profile:
      "A resilient fringe-to-mid intertidal mangrove thriving along tidal creek banks, utilizing dense prop root networks to dissipate current velocity and anchor unconsolidated estuarine silts.",
    aliases: [
      "rhizophora mucronata",
      "r. mucronata",
      "bakau kurap",
      "loop-root mangrove",
      "asiatic mangrove",
      "red mangrove",
    ],
  },
  {
    scientific_name: "Avicennia alba",
    genus: "Avicennia",
    common_name: "White Mangrove",
    local_name: "Api-Api Putih",
    root_architecture: "Shallow radial cable roots with erect pencil-like pneumatophores",
    ecological_profile:
      "A fast-colonizing pioneer intertidal mangrove adapted to newly accreted mudflats, relying on shallow cable roots and dense vertical pneumatophores for sediment aeration in anoxic soils.",
    aliases: ["avicennia alba", "a. alba", "api-api putih", "api api putih", "white mangrove"],
  },
  {
    scientific_name: "Avicennia marina",
    genus: "Avicennia",
    common_name: "Grey Mangrove",
    local_name: "Api-Api Jambu",
    root_architecture: "Lateral cable roots and dense clusters of breathing pneumatophores",
    ecological_profile:
      "A highly salt-tolerant pioneer mangrove species capable of withstanding wide salinity and tidal inundation gradients via salt-excreting leaves and dense pneumatophore root mats.",
    aliases: ["avicennia marina", "a. marina", "api-api jambu", "grey mangrove", "gray mangrove"],
  },
  {
    scientific_name: "Sonneratia alba",
    genus: "Sonneratia",
    common_name: "Mangrove Apple",
    local_name: "Perepat",
    root_architecture: "Subsurface cable roots producing thick, conical pneumatophores",
    ecological_profile:
      "A seaward-edge mangrove colonizer anchored by stout conical pneumatophores that buffer high-energy wave exposure and stabilize coarse sandy-mud foreshores.",
    aliases: ["sonneratia alba", "s. alba", "perepat", "mangrove apple"],
  },
  {
    scientific_name: "Bruguiera gymnorrhiza",
    genus: "Bruguiera",
    common_name: "Large-Leafed Orange Mangrove",
    local_name: "Tumu Merah",
    root_architecture: "Flanged buttress trunks with looping knee roots (pneumatophores)",
    ecological_profile:
      "A mid-to-upper intertidal climax mangrove stabilized by basal buttresses and looping knee roots, supporting mature estuarine canopy complexity and organic peat accumulation.",
    aliases: [
      "bruguiera gymnorrhiza",
      "b. gymnorrhiza",
      "tumu merah",
      "orange mangrove",
      "large-leafed orange mangrove",
    ],
  },
  {
    scientific_name: "Ceriops tagal",
    genus: "Ceriops",
    common_name: "Spurred Mangrove",
    local_name: "Tengar",
    root_architecture: "Flanged buttress base with fine surface lateral roots",
    ecological_profile:
      "A mid-to-upper intertidal mangrove prized for high-density timber and tannin content, anchoring compact clay-loam flats above mean sea level.",
    aliases: ["ceriops tagal", "c. tagal", "tengar", "spurred mangrove", "yellow mangrove"],
  },
  {
    scientific_name: "Lumnitzera racemosa",
    genus: "Lumnitzera",
    common_name: "White-Flowered Black Mangrove",
    local_name: "Teruntum Putih",
    root_architecture: "Shallow spreading cable roots with occasional looping pneumatophores",
    ecological_profile:
      "A landward-fringe mangrove adapted to sandy-mud backwaters and high-salinity margins, stabilizing upper coastal transition zones.",
    aliases: ["lumnitzera racemosa", "l. racemosa", "teruntum putih", "black mangrove"],
  },
  {
    scientific_name: "Xylocarpus granatum",
    genus: "Xylocarpus",
    common_name: "Cannonball Mangrove",
    local_name: "Nyireh Bunga",
    root_architecture: "Ribbon-like sinuous plank buttresses and spreading surface roots",
    ecological_profile:
      "An upper-estuarine mangrove characterized by snake-like surface plank roots that dissipate riverine flood scour along sheltered tidal channels.",
    aliases: ["xylocarpus granatum", "x. granatum", "nyireh bunga", "cannonball mangrove"],
  },
  {
    scientific_name: "Nypa fruticans",
    genus: "Nypa",
    common_name: "Mangrove Palm",
    local_name: "Nipah",
    root_architecture: "Subterranean dichotomously branching rhizome system",
    ecological_profile:
      "An estuarine brackish-water mangrove palm whose dense horizontal rhizomes bind soft riverbanks and buffer tidal wave scour.",
    aliases: ["nypa fruticans", "n. fruticans", "nipah", "nipa palm", "mangrove palm"],
  },
];

export function resolveMangroveSpecies(rawSpecies: string): TaxonomyProfile {
  const cleaned = rawSpecies.trim();
  const lower = cleaned.toLowerCase();

  for (const entry of MANGROVE_TAXONOMY_DB) {
    if (entry.scientific_name.toLowerCase() === lower) {
      return {
        scientific_name: entry.scientific_name,
        genus: entry.genus,
        common_name: entry.common_name,
        local_name: entry.local_name,
        root_architecture: entry.root_architecture,
        ecological_profile: entry.ecological_profile,
        match_status: "exact",
      };
    }
    if (entry.aliases.includes(lower)) {
      return {
        scientific_name: entry.scientific_name,
        genus: entry.genus,
        common_name: entry.common_name,
        local_name: entry.local_name,
        root_architecture: entry.root_architecture,
        ecological_profile: entry.ecological_profile,
        match_status: "alias",
      };
    }
  }

  for (const entry of MANGROVE_TAXONOMY_DB) {
    if (lower === entry.genus.toLowerCase() || lower.startsWith(`${entry.genus.toLowerCase()} `)) {
      return {
        scientific_name: cleaned,
        genus: entry.genus,
        common_name: `${entry.genus} spp. (Regional Mangrove)`,
        local_name: entry.local_name,
        root_architecture: entry.root_architecture,
        ecological_profile: `Regional mangrove taxon within genus *${entry.genus}*. ${entry.ecological_profile}`,
        match_status: "genus_fallback",
      };
    }
  }

  const genusGuess = cleaned.split(/\s+/)[0] || "Unclassified";
  return {
    scientific_name: cleaned,
    genus: genusGuess,
    common_name: "Unmapped Regional Mangrove Taxon",
    local_name: "Not Recorded in Regional Taxonomy DB",
    root_architecture: "Unverified species-specific root morphology",
    ecological_profile:
      "Species not present in the prototype regional taxonomy database; field taxonomic verification is recommended prior to structural comparison.",
    match_status: "unverified_custom",
  };
}
