"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Loader2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
} from "lucide-react";
import PhotoUpload from "@/components/inspection/PhotoUpload";
import TreeIdInput from "@/components/inspection/TreeIdInput";
import SitePlotSection from "@/components/inspection/SitePlotSection";
import SpeciesCombobox from "@/components/inspection/SpeciesCombobox";
import type {
  AssessmentPipelineResponse,
  RawInspectionInput,
  TreeCondition,
} from "@/lib/mangrovecare/types";

const CONDITION_OPTIONS: TreeCondition[] = ["HEALTHY", "FAIR", "POOR", "CRITICAL"];

// Realistic sample records for quick demo/testing — one per condition tier.
// inspection_date is filled with today's date at load time (see loadSample()).
const SAMPLE_RECORDS: Record<TreeCondition, Omit<RawInspectionInput, "inspection_date">> = {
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

const EMPTY_FORM: RawInspectionInput = {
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

function semanticConditionBadge(condition: TreeCondition): {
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

function computeLiveCompleteness(data: RawInspectionInput): {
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

export default function InspectionForm({
  onAssessmentGenerated,
}: {
  onAssessmentGenerated?: (formData: RawInspectionInput, result: AssessmentPipelineResponse) => void
} = {}) {
  const [formData, setFormData] = useState<RawInspectionInput>(EMPTY_FORM);

  const [validationErrors, setValidationErrors] = useState<
    Array<{ field: string; message: string }>
  >([]);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Collapsible section state
  const [siteContextOpen, setSiteContextOpen] = useState(true);
  const [stressorsOpen, setStressorsOpen] = useState(true);
  const [morphometricsOpen, setMorphometricsOpen] = useState(true);

  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const liveCompleteness = useMemo(() => computeLiveCompleteness(formData), [formData]);

  const inlineErrors = useMemo(() => {
    const map: Record<string, string> = {};
    for (const err of validationErrors) {
      map[err.field] = err.message;
    }
    if (touchedFields.tree_id && !map.tree_id) {
      const val = String(formData.tree_id ?? "").trim();
      if (!val) {
        map.tree_id = "Tree ID is required (format: MNG-XXX).";
      } else if (!/^MNG-\d{3,}$/i.test(val)) {
        map.tree_id = "Expected format MNG-XXX (e.g., MNG-001).";
      }
    }
    if (touchedFields.species && !map.species && !String(formData.species ?? "").trim()) {
      map.species = "Species is required.";
    }
    return map;
  }, [formData.species, formData.tree_id, touchedFields, validationErrors]);

  async function runAssessment(payload: RawInspectionInput) {
    setLoading(true);
    setApiError(null);
    setValidationErrors([]);

    try {
      // Run the full pipeline client-side for immediate results.
      // "auto" alone never reaches an LLM: the server-style env var names
      // checked inside synthesis.ts (GEMINI_API_KEY / OPENAI_API_KEY) are
      // never inlined into the browser bundle, so without an explicit
      // apiKey the pipeline always falls through to the offline rules
      // engine. Passing the Groq key here (NEXT_PUBLIC_, so it IS inlined
      // client-side) upgrades synthesis to real LLM reasoning when the key
      // is configured, with automatic fallback to offline rules if it
      // fails — never silently swapped, the UI shows which one ran.
      const { runMangroveCarePipeline, ValidationGateError } = await import("@/lib/mangrovecare/pipeline");
      const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY || "";
      let result: AssessmentPipelineResponse;
      try {
        result = await runMangroveCarePipeline(payload, {
          provider: groqKey ? "groq" : "offline",
          apiKey: groqKey,
          model: "openai/gpt-oss-120b",
        });
      } catch (err) {
        if (err instanceof ValidationGateError) {
          setValidationErrors(err.errors);
          requestAnimationFrame(() => errorSummaryRef.current?.focus());
          setApiError("Please fix the validation errors above.");
          return;
        }
        throw err;
      }

      // Fire-and-forget: persist to backend asynchronously (don't block the UI)
      const apiBase = process.env.NEXT_PUBLIC_API_ENDPOINT ?? "";
      if (apiBase) {
        fetch(`${apiBase}/assessments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inspection: payload, save: true, synthesis: { provider: "auto" } }),
        }).catch(() => {/* ignore persistence errors for demo */});
      }

      // Surface results immediately
      if (onAssessmentGenerated && result.assessment) {
        onAssessmentGenerated(payload, result);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Assessment pipeline failed.");
    } finally {
      setLoading(false);
    }
  }

  function loadSample(condition: TreeCondition | "") {
    if (!condition) return;
    const sample = SAMPLE_RECORDS[condition];
    setFormData({
      ...EMPTY_FORM,
      ...sample,
      inspection_date: new Date().toISOString().slice(0, 10),
    });
    setValidationErrors([]);
    setTouchedFields({});
    setApiError(null);
  }

  function handleClearForm() {
    setFormData({ ...EMPTY_FORM });
    setValidationErrors([]);
    setTouchedFields({});
    setApiError(null);
  }

  function updateField<K extends keyof RawInspectionInput>(key: K, value: RawInspectionInput[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  function markTouched(field: string) {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runAssessment(formData);
  }

  // Create input style helper
  const getInputStyles = (hasError: boolean = false): React.CSSProperties => ({
    display: 'block',
    width: '100%',
    height: '44px',
    padding: '0 14px',
    borderRadius: '10px',
    border: `1px solid ${hasError ? '#EF4444' : '#D1D5DB'}`,
    backgroundColor: '#FFFFFF',
    background: '#FFFFFF',
    color: '#111827',
    fontFamily: 'inherit',
    fontSize: '14px',
    lineHeight: '1.5',
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const,
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1)',
  });

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const t = e.target as HTMLElement;
    t.style.borderColor = '#10B981';
    t.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.15)';
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>, hasError: boolean) => {
    const t = e.target as HTMLElement;
    if (!hasError) {
      t.style.borderColor = '#D1D5DB';
      t.style.boxShadow = 'none';
    }
  };

  return (
    <div>
      {/* Professional SaaS Card Container */}
      <div 
        className="bg-white overflow-hidden"
        style={{ 
          borderRadius: '16px',
          border: '1px solid rgba(0, 0, 0, 0.06)',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.08)'
        }}
      >
        {/* Field Inspection Data Entry Form */}
            <section aria-label="Field Inspection Data Entry">
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 lg:p-8 space-y-6" style={{ fontFamily: 'inherit' }}>
                {/* Header Section */}
                <div className="space-y-4 pb-6 border-b" style={{ borderColor: '#E5E7EB' }}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2.5">
                        <FlaskConical className="h-5 w-5" style={{ color: '#10B981' }} aria-hidden="true" />
                        <h1 
                          className="font-semibold" 
                          style={{ 
                            fontSize: '20px', 
                            lineHeight: '1.5',
                            color: '#064E3B',
                            fontWeight: 600
                          }}
                        >
                          Field Inspection Input
                        </h1>
                      </div>

                      {/* Try a Sample — quickly populate the form for demo/testing */}
                      <label
                        htmlFor="try-sample-select"
                        className="flex items-center gap-2"
                        style={{
                          borderRadius: '9999px',
                          border: '1px solid #D1FAE5',
                          backgroundColor: '#F0FDF9',
                          padding: '5px 6px 5px 12px',
                        }}
                      >
                        <span style={{ fontSize: '12px', fontWeight: 500, color: '#065F46', whiteSpace: 'nowrap' }}>
                          Try a sample
                        </span>
                        <select
                          id="try-sample-select"
                          value=""
                          onChange={(e) => loadSample(e.target.value as TreeCondition | "")}
                          style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#10B981',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #D1FAE5',
                            borderRadius: '9999px',
                            padding: '4px 10px',
                            fontFamily: 'inherit',
                            cursor: 'pointer',
                            outline: 'none',
                          }}
                        >
                          <option value="">Select…</option>
                          <option value="HEALTHY">Healthy</option>
                          <option value="FAIR">Fair</option>
                          <option value="POOR">Poor</option>
                          <option value="CRITICAL">Critical</option>
                        </select>
                      </label>
                    </div>
                    <p 
                      className="text-sm"
                      style={{ 
                        fontSize: '13px',
                        color: '#6B7280',
                        lineHeight: '1.5'
                      }}
                    >
                      Record mangrove health observations for AI-powered assessment
                    </p>
                  </div>

                  {/* Completeness Status & Progress */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span 
                        className="inline-flex items-center gap-1.5 px-3 py-1.5"
                        style={{
                          borderRadius: '9999px',
                          backgroundColor: '#D1FAE5',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#065F46'
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" style={{ color: '#10B981' }} aria-hidden="true" />
                        {liveCompleteness.label}
                      </span>
                      <span 
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}
                      >
                        SCHEMA GATE
                      </span>
                    </div>
                    <div
                      style={{
                        height: '5px',
                        width: '100%',
                        borderRadius: '9999px',
                        backgroundColor: '#E5E7EB',
                        overflow: 'hidden'
                      }}
                      aria-hidden="true"
                    >
                      <div
                        style={{
                          height: '100%',
                          borderRadius: '9999px',
                          backgroundColor: '#10B981',
                          width: `${Math.round((liveCompleteness.supplied / liveCompleteness.total) * 100)}%`,
                          transition: 'width 200ms cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  {/* Focusable Error Summary */}
                  {validationErrors.length > 0 && (
                    <div
                      ref={errorSummaryRef}
                      role="alert"
                      tabIndex={-1}
                      aria-labelledby="validation-error-summary-title"
                      className="p-4 space-y-2 focus:outline-none"
                      style={{
                        borderRadius: '10px',
                        border: '1px solid #EF4444',
                        backgroundColor: '#FEE2E2',
                        fontSize: '13px',
                        color: '#991B1B'
                      }}
                    >
                      <div
                        id="validation-error-summary-title"
                        className="flex items-center gap-2 font-semibold"
                      >
                        <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Completeness Gate Rejected Input
                      </div>
                      <ul className="list-disc pl-5 space-y-1">
                        {validationErrors.map((err, i) => (
                          <li key={i}>
                            <a
                              href={`#field-${err.field}`}
                              className="underline font-medium hover:text-[#7F1D1D]"
                            >
                              {err.field}
                            </a>
                            : {err.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {apiError && validationErrors.length === 0 && (
                    <div
                      role="alert"
                      className="p-4 flex items-center gap-2"
                      style={{
                        borderRadius: '10px',
                        border: '1px solid #EF4444',
                        backgroundColor: '#FEE2E2',
                        fontSize: '13px',
                        color: '#991B1B'
                      }}
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  {/* 1. Identification Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid #E5E7EB' }}>
                      <h2 
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: '#374151'
                        }}
                      >
                        1. Identification
                      </h2>
                      <span 
                        className="px-2.5 py-1"
                        style={{
                          borderRadius: '6px',
                          backgroundColor: '#FEE2E2',
                          border: '1px solid #FCA5A5',
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#991B1B'
                        }}
                      >
                        MANDATORY
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="field-tree_id"
                          className="block mb-1.5"
                          style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}
                        >
                          Tree ID <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <TreeIdInput
                          id="field-tree_id"
                          value={formData.tree_id ?? ""}
                          onChange={(full) => updateField("tree_id", full)}
                          onBlur={() => markTouched("tree_id")}
                          error={Boolean(inlineErrors.tree_id)}
                        />
                        {inlineErrors.tree_id && (
                          <p id="error-tree_id" style={{ marginTop: '6px', fontSize: '12px', color: '#EF4444' }}>
                            {inlineErrors.tree_id}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="field-species"
                          className="block mb-1.5"
                          style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}
                        >
                          Species <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <SpeciesCombobox
                          id="field-species"
                          value={formData.species ?? ""}
                          onChange={(v) => updateField("species", v)}
                          onBlur={() => markTouched("species")}
                          error={Boolean(inlineErrors.species)}
                        />
                        {inlineErrors.species && (
                          <p id="error-species" style={{ marginTop: '6px', fontSize: '12px', color: '#EF4444' }}>
                            {inlineErrors.species}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 2. Site & Plot Context */}
                  <SitePlotSection
                    siteName={formData.site_name ?? null}
                    plotCode={formData.plot_code ?? null}
                    coordinates={formData.coordinates ?? null}
                    onSiteNameChange={(v) => updateField("site_name", v)}
                    onPlotCodeChange={(v) => updateField("plot_code", v)}
                    onCoordinatesChange={(v) => updateField("coordinates", v)}
                    isOpen={siteContextOpen}
                    onToggle={() => setSiteContextOpen(!siteContextOpen)}
                    getInputStyles={getInputStyles}
                    handleInputFocus={handleInputFocus}
                    handleInputBlur={handleInputBlur}
                  />

                  {/* 3. Overall Health Status */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid #E5E7EB' }}>
                      <h2 
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: '#374151'
                        }}
                      >
                        2. Reported Tree Condition
                      </h2>
                      <span 
                        className="px-2.5 py-1"
                        style={{
                          borderRadius: '6px',
                          backgroundColor: '#FEE2E2',
                          border: '1px solid #FCA5A5',
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#991B1B'
                        }}
                      >
                        MANDATORY
                      </span>
                    </div>
                    <div
                      id="field-tree_condition"
                      role="radiogroup"
                      aria-label="Reported Tree Condition"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                    >
                      {CONDITION_OPTIONS.map((cond) => {
                        const selected = (formData.tree_condition ?? "").toUpperCase() === cond;
                        const colors = semanticConditionBadge(cond);
                        return (
                          <button
                            key={cond}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => updateField("tree_condition", cond)}
                            style={{
                              borderRadius: '10px',
                              border: `2px solid ${selected ? colors.border : '#D1D5DB'}`,
                              backgroundColor: selected ? colors.bg : '#FFFFFF',
                              color: selected ? colors.text : '#374151',
                              padding: '12px 8px',
                              fontSize: '13px',
                              fontWeight: 600,
                              transition: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
                              cursor: 'pointer',
                              minHeight: '44px'
                            }}
                            onMouseEnter={(e) => {
                              if (!selected) {
                                e.currentTarget.style.backgroundColor = '#F9FAFB';
                                e.currentTarget.style.borderColor = '#9CA3AF';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!selected) {
                                e.currentTarget.style.backgroundColor = '#FFFFFF';
                                e.currentTarget.style.borderColor = '#D1D5DB';
                              }
                            }}
                          >
                            {cond}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Sub-Systems */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid #E5E7EB' }}>
                      <h2 
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: '#374151'
                        }}
                      >
                        3. Sub-System Observations
                      </h2>
                      <span 
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}
                      >
                        Min. 1 required
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="field-root_condition"
                          className="block mb-1.5"
                          style={{
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#374151'
                          }}
                        >
                          Root Condition
                        </label>
                        <input
                          id="field-root_condition"
                          type="text"
                          placeholder="e.g., Partially exposed roots observed"
                          value={formData.root_condition ?? ""}
                          onChange={(e) => updateField("root_condition", e.target.value || null)}
                          style={getInputStyles()}
                          onFocus={handleInputFocus}
                          onBlurCapture={(e) => handleInputBlur(e, false)}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="field-leaf_condition"
                          className="block mb-1.5"
                          style={{
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#374151'
                          }}
                        >
                          Leaf / Canopy Condition
                        </label>
                        <input
                          id="field-leaf_condition"
                          type="text"
                          placeholder="e.g., Healthy"
                          value={formData.leaf_condition ?? ""}
                          onChange={(e) => updateField("leaf_condition", e.target.value || null)}
                          style={getInputStyles()}
                          onFocus={handleInputFocus}
                          onBlurCapture={(e) => handleInputBlur(e, false)}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="field-soil_condition"
                          className="block mb-1.5"
                          style={{
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#374151'
                          }}
                        >
                          Soil Condition
                        </label>
                        <input
                          id="field-soil_condition"
                          type="text"
                          placeholder="Leave blank if Not Recorded"
                          value={formData.soil_condition ?? ""}
                          onChange={(e) => updateField("soil_condition", e.target.value || null)}
                          style={getInputStyles()}
                          onFocus={handleInputFocus}
                          onBlurCapture={(e) => handleInputBlur(e, false)}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="field-water_condition"
                          className="block mb-1.5"
                          style={{
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#374151'
                          }}
                        >
                          Water Condition
                        </label>
                        <input
                          id="field-water_condition"
                          type="text"
                          placeholder="Leave blank if Not Recorded"
                          value={formData.water_condition ?? ""}
                          onChange={(e) => updateField("water_condition", e.target.value || null)}
                          style={getInputStyles()}
                          onFocus={handleInputFocus}
                          onBlurCapture={(e) => handleInputBlur(e, false)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 4. Stressors & Observations - Collapsible */}
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => setStressorsOpen(!stressorsOpen)}
                      className="w-full flex items-center justify-between pb-3"
                      style={{ borderBottom: '1px solid #E5E7EB' }}
                    >
                      <h2 
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: '#374151'
                        }}
                      >
                        4. Stressors & Field Notes
                      </h2>
                      <div className="flex items-center gap-2">
                        <span 
                          className="px-2.5 py-1"
                          style={{
                            borderRadius: '6px',
                            backgroundColor: '#F3F4F6',
                            border: '1px solid #D1D5DB',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: '#6B7280'
                          }}
                        >
                          OPTIONAL
                        </span>
                        {stressorsOpen ? (
                          <ChevronUp className="h-4 w-4" style={{ color: '#6B7280' }} />
                        ) : (
                          <ChevronDown className="h-4 w-4" style={{ color: '#6B7280' }} />
                        )}
                      </div>
                    </button>

                    {stressorsOpen && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label
                              htmlFor="field-signs_of_erosion"
                              className="block mb-1.5"
                              style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                color: '#374151'
                              }}
                            >
                              Signs of Erosion
                            </label>
                            <input
                              id="field-signs_of_erosion"
                              type="text"
                              placeholder="e.g., Soil erosion near base"
                              value={
                                typeof formData.signs_of_erosion === "boolean"
                                  ? String(formData.signs_of_erosion)
                                  : formData.signs_of_erosion ?? ""
                              }
                              onChange={(e) => updateField("signs_of_erosion", e.target.value || null)}
                              style={getInputStyles()}
                              onFocus={handleInputFocus}
                              onBlurCapture={(e) => handleInputBlur(e, false)}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="field-physical_damage"
                              className="block mb-1.5"
                              style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                color: '#374151'
                              }}
                            >
                              Trunk & Physical Damage
                            </label>
                            <input
                              id="field-physical_damage"
                              type="text"
                              placeholder="Leave blank if Not Recorded"
                              value={
                                typeof formData.physical_damage === "boolean"
                                  ? String(formData.physical_damage)
                                  : formData.physical_damage ?? ""
                              }
                              onChange={(e) => updateField("physical_damage", e.target.value || null)}
                              style={getInputStyles()}
                              onFocus={handleInputFocus}
                              onBlurCapture={(e) => handleInputBlur(e, false)}
                            />
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="field-observations"
                            className="block mb-1.5"
                            style={{
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#374151'
                            }}
                          >
                            Additional Field Observations
                          </label>
                          <textarea
                            id="field-observations"
                            rows={3}
                            placeholder="Free-text observations (parsed for keywords without extrapolating severity)"
                            value={formData.observations ?? ""}
                            onChange={(e) => updateField("observations", e.target.value || null)}
                            style={{
                              ...getInputStyles(),
                              height: 'auto',
                              padding: '12px 14px',
                              resize: 'vertical'
                            }}
                            onFocus={handleInputFocus}
                            onBlurCapture={(e) => handleInputBlur(e, false)}
                          />
                        </div>

                        {/* Photo Upload Component */}
                        <div>
                          <PhotoUpload
                            maxFiles={5}
                            maxSizeMB={10}
                            className="border-dashed"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. Morphometrics & Metadata - Collapsible */}
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => setMorphometricsOpen(!morphometricsOpen)}
                      className="w-full flex items-center justify-between pb-3"
                      style={{ borderBottom: '1px solid #E5E7EB' }}
                    >
                      <h2 
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: '#374151'
                        }}
                      >
                        5. Morphometrics & Metadata
                      </h2>
                      <div className="flex items-center gap-2">
                        <span 
                          className="px-2.5 py-1"
                          style={{
                            borderRadius: '6px',
                            backgroundColor: '#F3F4F6',
                            border: '1px solid #D1D5DB',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: '#6B7280'
                          }}
                        >
                          OPTIONAL
                        </span>
                        {morphometricsOpen ? (
                          <ChevronUp className="h-4 w-4" style={{ color: '#6B7280' }} />
                        ) : (
                          <ChevronDown className="h-4 w-4" style={{ color: '#6B7280' }} />
                        )}
                      </div>
                    </button>

                    {morphometricsOpen && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <label
                            htmlFor="field-height_m"
                            className="block mb-1.5"
                            style={{
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#374151'
                            }}
                          >
                            Height (m)
                          </label>
                          <input
                            id="field-height_m"
                            type="number"
                            step="0.1"
                            min="0.1"
                            placeholder="—"
                            value={formData.height_m ?? ""}
                            onChange={(e) =>
                              updateField("height_m", e.target.value ? Number(e.target.value) : null)
                            }
                            style={getInputStyles()}
                            onFocus={handleInputFocus}
                            onBlurCapture={(e) => handleInputBlur(e, false)}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-trunk_diameter_cm"
                            className="block mb-1.5"
                            style={{
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#374151'
                            }}
                          >
                            DBH (cm)
                          </label>
                          <input
                            id="field-trunk_diameter_cm"
                            type="number"
                            step="0.1"
                            min="0.1"
                            placeholder="—"
                            value={formData.trunk_diameter_cm ?? ""}
                            onChange={(e) =>
                              updateField(
                                "trunk_diameter_cm",
                                e.target.value ? Number(e.target.value) : null
                              )
                            }
                            style={getInputStyles()}
                            onFocus={handleInputFocus}
                            onBlurCapture={(e) => handleInputBlur(e, false)}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-inspection_date"
                            className="block mb-1.5"
                            style={{
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#374151'
                            }}
                          >
                            Date
                          </label>
                          <input
                            id="field-inspection_date"
                            type="date"
                            value={formData.inspection_date ?? ""}
                            onChange={(e) =>
                              updateField("inspection_date", e.target.value || null)
                            }
                            style={getInputStyles()}
                            onFocus={handleInputFocus}
                            onBlurCapture={(e) => handleInputBlur(e, false)}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-inspector_name"
                            className="block mb-1.5"
                            style={{
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#374151'
                            }}
                          >
                            Inspector
                          </label>
                          <input
                            id="field-inspector_name"
                            type="text"
                            placeholder="Unassigned"
                            value={formData.inspector_name ?? ""}
                            onChange={(e) =>
                              updateField("inspector_name", e.target.value || null)
                            }
                            style={getInputStyles()}
                            onFocus={handleInputFocus}
                            onBlurCapture={(e) => handleInputBlur(e, false)}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Primary CTA Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2.5 shadow-sm"
                    style={{
                      borderRadius: '10px',
                      backgroundColor: loading ? '#9CA3AF' : '#10B981',
                      color: '#FFFFFF',
                      padding: '14px 24px',
                      fontSize: '14px',
                      fontWeight: 600,
                      transition: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      minHeight: '48px',
                      border: 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (!loading) {
                        e.currentTarget.style.backgroundColor = '#059669';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!loading) {
                        e.currentTarget.style.backgroundColor = '#10B981';
                      }
                    }}
                    onMouseDown={(e) => {
                      if (!loading) {
                        e.currentTarget.style.transform = 'scale(0.98)';
                      }
                    }}
                    onMouseUp={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Generating Assessment...
                      </>
                    ) : (
                      <>
                        <Activity className="h-5 w-5" aria-hidden="true" />
                        Generate & Save Assessment
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
  );
}
