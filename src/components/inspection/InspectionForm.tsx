"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import SitePlotSection from "@/components/inspection/SitePlotSection";
import type {
  AssessmentPipelineResponse,
  RawInspectionInput,
  TreeCondition,
} from "@/lib/mangrovecare/types";
import { getInputStyles, handleInputBlur, handleInputFocus } from "./formStyles";
import {
  computeLiveCompleteness,
  EMPTY_FORM,
  SAMPLE_RECORDS,
} from "./inspectionDefaults";
import {
  IdentificationSection,
  MorphometricsSection,
  ReportedConditionSection,
  StressorsSection,
  SubSystemSection,
} from "./InspectionSections";

export default function InspectionForm({
  onAssessmentGenerated,
}: {
  onAssessmentGenerated?: (formData: RawInspectionInput, result: AssessmentPipelineResponse) => void;
} = {}) {
  const [formData, setFormData] = useState<RawInspectionInput>(EMPTY_FORM);
  const [validationErrors, setValidationErrors] = useState<
    Array<{ field: string; message: string }>
  >([]);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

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
      // Run the 4-layer pipeline client-side for immediate results.
      // Pass NEXT_PUBLIC_GROQ_API_KEY explicitly so browser builds can use LLM synthesis
      // with automatic fallback to offline deterministic rules on error.
      const { runMangroveCarePipeline, ValidationGateError } = await import(
        "@/lib/mangrovecare/pipeline"
      );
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

      // Fire-and-forget persistence to backend if configured
      const apiBase = process.env.NEXT_PUBLIC_API_ENDPOINT ?? "";
      if (apiBase) {
        fetch(`${apiBase}/assessments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inspection: payload, save: true, synthesis: { provider: "auto" } }),
        }).catch(() => {});
      }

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

  return (
    <div>
      <div
        className="bg-white overflow-hidden"
        style={{
          borderRadius: "16px",
          border: "1px solid rgba(0, 0, 0, 0.06)",
          boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.08)",
        }}
      >
        <section aria-label="Field Inspection Data Entry">
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 lg:p-8 space-y-6" style={{ fontFamily: "inherit" }}>
            {/* Header Section */}
            <div className="space-y-4 pb-6 border-b" style={{ borderColor: "#E5E7EB" }}>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <FlaskConical className="h-5 w-5" style={{ color: "#10B981" }} aria-hidden="true" />
                    <h1
                      className="font-semibold"
                      style={{
                        fontSize: "20px",
                        lineHeight: "1.5",
                        color: "#064E3B",
                        fontWeight: 600,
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
                      borderRadius: "9999px",
                      border: "1px solid #D1FAE5",
                      backgroundColor: "#F0FDF9",
                      padding: "5px 6px 5px 12px",
                    }}
                  >
                    <span style={{ fontSize: "12px", fontWeight: 500, color: "#065F46", whiteSpace: "nowrap" }}>
                      Try a sample
                    </span>
                    <select
                      id="try-sample-select"
                      value=""
                      onChange={(e) => loadSample(e.target.value as TreeCondition | "")}
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#10B981",
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #D1FAE5",
                        borderRadius: "9999px",
                        padding: "4px 10px",
                        fontFamily: "inherit",
                        cursor: "pointer",
                        outline: "none",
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
                    fontSize: "13px",
                    color: "#6B7280",
                    lineHeight: "1.5",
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
                      borderRadius: "9999px",
                      backgroundColor: "#D1FAE5",
                      fontSize: "12px",
                      fontWeight: 500,
                      color: "#065F46",
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#10B981" }} aria-hidden="true" />
                    {liveCompleteness.label}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: "#6B7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    SCHEMA GATE
                  </span>
                </div>
                <div
                  style={{
                    height: "5px",
                    width: "100%",
                    borderRadius: "9999px",
                    backgroundColor: "#E5E7EB",
                    overflow: "hidden",
                  }}
                  aria-hidden="true"
                >
                  <div
                    style={{
                      height: "100%",
                      borderRadius: "9999px",
                      backgroundColor: "#10B981",
                      width: `${Math.round((liveCompleteness.supplied / liveCompleteness.total) * 100)}%`,
                      transition: "width 200ms cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {validationErrors.length > 0 && (
                <div
                  ref={errorSummaryRef}
                  role="alert"
                  tabIndex={-1}
                  aria-labelledby="validation-error-summary-title"
                  className="p-4 space-y-2 focus:outline-none"
                  style={{
                    borderRadius: "10px",
                    border: "1px solid #EF4444",
                    backgroundColor: "#FEE2E2",
                    fontSize: "13px",
                    color: "#991B1B",
                  }}
                >
                  <div id="validation-error-summary-title" className="flex items-center gap-2 font-semibold">
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Completeness Gate Rejected Input
                  </div>
                  <ul className="list-disc pl-5 space-y-1">
                    {validationErrors.map((err, i) => (
                      <li key={i}>
                        <a href={`#field-${err.field}`} className="underline font-medium hover:text-[#7F1D1D]">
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
                    borderRadius: "10px",
                    border: "1px solid #EF4444",
                    backgroundColor: "#FEE2E2",
                    fontSize: "13px",
                    color: "#991B1B",
                  }}
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{apiError}</span>
                </div>
              )}

              <IdentificationSection
                formData={formData}
                inlineErrors={inlineErrors}
                updateField={updateField}
                markTouched={markTouched}
              />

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

              <ReportedConditionSection treeCondition={formData.tree_condition} updateField={updateField} />

              <SubSystemSection formData={formData} updateField={updateField} />

              <StressorsSection
                formData={formData}
                isOpen={stressorsOpen}
                onToggle={() => setStressorsOpen(!stressorsOpen)}
                updateField={updateField}
              />

              <MorphometricsSection
                formData={formData}
                isOpen={morphometricsOpen}
                onToggle={() => setMorphometricsOpen(!morphometricsOpen)}
                updateField={updateField}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 shadow-sm"
                style={{
                  borderRadius: "10px",
                  backgroundColor: loading ? "#9CA3AF" : "#10B981",
                  color: "#FFFFFF",
                  padding: "14px 24px",
                  fontSize: "14px",
                  fontWeight: 600,
                  transition: "all 150ms cubic-bezier(0.4, 0, 0.2, 1)",
                  cursor: loading ? "not-allowed" : "pointer",
                  minHeight: "48px",
                  border: "none",
                }}
                onMouseEnter={(e) => {
                  if (!loading) e.currentTarget.style.backgroundColor = "#059669";
                }}
                onMouseLeave={(e) => {
                  if (!loading) e.currentTarget.style.backgroundColor = "#10B981";
                }}
                onMouseDown={(e) => {
                  if (!loading) e.currentTarget.style.transform = "scale(0.98)";
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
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
