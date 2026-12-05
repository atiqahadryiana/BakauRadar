"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Copy,
  Database,
  Download,
  FileJson,
  FileText,
  FlaskConical,
  Layers,
  Loader2,
  MapPin,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import RegistryView from "@/components/RegistryView";
import { MANGROVE_TAXONOMY_DB } from "@/lib/mangrovecare/taxonomy";
import type {
  AssessmentPipelineResponse,
  AssessmentRecord,
  RawInspectionInput,
  RegistrySummary,
  RiskLevel,
  SynthesisProvider,
  TreeCondition,
  VerificationStatus,
} from "@/lib/mangrovecare/types";

interface ProviderStatus {
  gemini: boolean;
  openai: boolean;
  offline_deterministic: boolean;
}

interface AssessApiResponse extends AssessmentPipelineResponse {
  record_id?: string | null;
  verification_status?: VerificationStatus | null;
}

const CONDITION_OPTIONS: TreeCondition[] = ["HEALTHY", "FAIR", "POOR", "CRITICAL"];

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

const EMPTY_SUMMARY: RegistrySummary = {
  total_inspections: 0,
  verified_count: 0,
  pending_review_count: 0,
  high_risk_count: 0,
  critical_condition_count: 0,
  avg_completeness_pct: 0,
  by_condition: { HEALTHY: 0, FAIR: 0, POOR: 0, CRITICAL: 0 },
  by_risk: { LOW: 0, MEDIUM: 0, HIGH: 0 },
};

function semanticConditionBadge(condition: TreeCondition): string {
  switch (condition) {
    case "HEALTHY":
      return "bg-[#BBF7D0] text-[#052E16] border-[#4ADE80]";
    case "FAIR":
      return "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]";
    case "POOR":
    case "CRITICAL":
      return "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]";
  }
}

function semanticRiskBadge(risk: RiskLevel): string {
  switch (risk) {
    case "LOW":
      return "bg-[#BBF7D0] text-[#052E16] border-[#4ADE80]";
    case "MEDIUM":
      return "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]";
    case "HIGH":
      return "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]";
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

function extractShortFollowUp(intervalText: string): string {
  const match = intervalText.match(/^(\d+\s*to\s*\d+\s*(?:days|months))/i);
  if (match) {
    return match[1].replace(/\s+to\s+/i, "–").replace(/days/i, "Days").replace(/months/i, "Months");
  }
  return intervalText.split("(")[0].trim();
}

export default function MangroveCareApp() {
  const [workspaceView, setWorkspaceView] = useState<"workbench" | "registry">("workbench");
  const [formData, setFormData] = useState<RawInspectionInput>(EMPTY_FORM);
  const [inputMode, setInputMode] = useState<"form" | "json">("form");
  const [rawJsonText, setRawJsonText] = useState<string>(JSON.stringify(EMPTY_FORM, null, 2));
  const [saveToRegistry, setSaveToRegistry] = useState<boolean>(true);

  const [provider, setProvider] = useState<SynthesisProvider>("auto");
  const [runtimeApiKey, setRuntimeApiKey] = useState<string>("");
  const [modelOverride, setModelOverride] = useState<string>("");
  const [providerStatus, setProviderStatus] = useState<ProviderStatus>({
    gemini: false,
    openai: false,
    offline_deterministic: true,
  });

  const [result, setResult] = useState<AssessApiResponse | null>(null);
  const [activeRecordMeta, setActiveRecordMeta] = useState<{
    id: string;
    verification_status: VerificationStatus;
    verified_by: string | null;
    verified_at: string | null;
    verification_notes: string | null;
  } | null>(null);
  const [officerName, setOfficerName] = useState<string>("");
  const [verificationNotes, setVerificationNotes] = useState<string>("");
  const [verifying, setVerifying] = useState<boolean>(false);

  const [registryRecords, setRegistryRecords] = useState<AssessmentRecord[]>([]);
  const [registrySummary, setRegistrySummary] = useState<RegistrySummary>(EMPTY_SUMMARY);

  const [validationErrors, setValidationErrors] = useState<
    Array<{ field: string; message: string }>
  >([]);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"report" | "pipeline" | "markdown">("report");
  const [copied, setCopied] = useState<boolean>(false);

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

  const refreshRegistry = useCallback(async () => {
    try {
      const res = await fetch("/api/assessments");
      if (!res.ok) return;
      const data = (await res.json()) as {
        records: AssessmentRecord[];
        summary: RegistrySummary;
      };
      setRegistryRecords(data.records ?? []);
      setRegistrySummary(data.summary ?? EMPTY_SUMMARY);
    } catch {
      // Ignore transient load error
    }
  }, []);

  useEffect(() => {
    fetch("/api/assess")
      .then((res) => res.json())
      .then((data) => {
        if (data?.configured_providers) {
          setProviderStatus(data.configured_providers);
        }
      })
      .catch(() => {});

    void refreshRegistry();
  }, [refreshRegistry]);

  async function runAssessment(payload: RawInspectionInput) {
    setLoading(true);
    setApiError(null);
    setValidationErrors([]);

    try {
      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inspection: payload,
          save: saveToRegistry,
          synthesis: {
            provider,
            apiKey: runtimeApiKey.trim() || undefined,
            model: modelOverride.trim() || undefined,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 422 && Array.isArray(data.validation_errors)) {
          setValidationErrors(data.validation_errors);
          requestAnimationFrame(() => errorSummaryRef.current?.focus());
        }
        setApiError(data.error || "Assessment pipeline failed.");
        return;
      }

      const typed = data as AssessApiResponse;
      setResult(typed);
      if (typed.record_id) {
        setActiveRecordMeta({
          id: typed.record_id,
          verification_status: typed.verification_status ?? "pending_review",
          verified_by: null,
          verified_at: null,
          verification_notes: null,
        });
        setOfficerName("");
        setVerificationNotes("");
        void refreshRegistry();
      } else {
        setActiveRecordMeta(null);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error executing assessment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerificationUpdate(nextStatus: VerificationStatus) {
    if (!activeRecordMeta) return;
    setVerifying(true);
    setApiError(null);
    try {
      const res = await fetch(`/api/assessments/${activeRecordMeta.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verification_status: nextStatus,
          verified_by: officerName.trim() || "Certified Environmental Officer",
          verification_notes: verificationNotes.trim() || null,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        setApiError(err.error || "Failed to update verification status.");
        return;
      }
      const updated = (await res.json()) as AssessmentRecord;
      setActiveRecordMeta({
        id: updated.id,
        verification_status: updated.verification_status,
        verified_by: updated.verified_by,
        verified_at: updated.verified_at,
        verification_notes: updated.verification_notes,
      });
      void refreshRegistry();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to update verification status.");
    } finally {
      setVerifying(false);
    }
  }

  function handleOpenSavedRecord(record: AssessmentRecord) {
    setFormData(record.raw_input);
    setRawJsonText(JSON.stringify(record.raw_input, null, 2));
    setResult({
      ...record.pipeline,
      record_id: record.id,
      verification_status: record.verification_status,
    });
    setActiveRecordMeta({
      id: record.id,
      verification_status: record.verification_status,
      verified_by: record.verified_by,
      verified_at: record.verified_at,
      verification_notes: record.verification_notes,
    });
    setOfficerName(record.verified_by ?? "");
    setVerificationNotes(record.verification_notes ?? "");
    setValidationErrors([]);
    setApiError(null);
    setWorkspaceView("workbench");
  }

  async function handleDeleteSavedRecord(id: string) {
    const res = await fetch(`/api/assessments/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (activeRecordMeta?.id === id) {
        setActiveRecordMeta(null);
      }
      await refreshRegistry();
    }
  }

  function handleClearForm() {
    setFormData({ ...EMPTY_FORM });
    setRawJsonText(JSON.stringify(EMPTY_FORM, null, 2));
    setResult(null);
    setActiveRecordMeta(null);
    setValidationErrors([]);
    setTouchedFields({});
    setApiError(null);
  }

  function updateField<K extends keyof RawInspectionInput>(key: K, value: RawInspectionInput[K]) {
    setFormData((prev) => {
      const updated = { ...prev, [key]: value };
      setRawJsonText(JSON.stringify(updated, null, 2));
      return updated;
    });
  }

  function markTouched(field: string) {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (inputMode === "json") {
      try {
        const parsed = JSON.parse(rawJsonText) as RawInspectionInput;
        setFormData(parsed);
        void runAssessment(parsed);
      } catch {
        setApiError("Raw JSON syntax error: please fix JSON formatting before generating.");
      }
      return;
    }
    void runAssessment(formData);
  }

  async function handleCopyMarkdown() {
    if (!result) return;
    await navigator.clipboard.writeText(result.markdown_report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadMarkdown() {
    if (!result || !result.validation.normalized) return;
    const blob = new Blob([result.markdown_report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BakauRadar_${result.validation.normalized.tree_id}_Assessment.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadJson() {
    if (!result || !result.validation.normalized) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BakauRadar_${result.validation.normalized.tree_id}_Data.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="relative min-h-screen flex flex-col text-[#052E16]">
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: "url('/BakauBackground.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed",
          filter: "blur(1px)",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 z-0"
        style={{ backgroundColor: "rgba(244, 247, 245, 0.45)", pointerEvents: "none" }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex min-h-screen flex-col">
      {/* Top Navigation Bar — Deep Canopy (#052E16), 64px height */}
      <header className="no-print bg-[#052E16] text-white border-b border-[#15803D]/40">
        <div className="mx-auto max-w-[1360px] min-h-[64px] px-4 sm:px-6 py-2.5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px]"
              aria-hidden="true"
            >
              <img src="/BakauRadarLogo3.png" alt="BakauRadar logo" className="h-full w-full rounded-[10px] object-contain" />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[20px] font-bold tracking-[-0.02em] text-white">
                BakauRadar
              </span>
              <span className="rounded-full bg-[#15803D] px-3 py-0.5 text-[12px] font-medium text-[#BBF7D0]">
                Coastal Ecological Risk Intelligence
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2" aria-label="Primary Navigation">
            <button
              type="button"
              onClick={() => setWorkspaceView("workbench")}
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                workspaceView === "workbench"
                  ? "bg-[#4ADE80] text-[#052E16] font-semibold"
                  : "bg-[#15803D]/50 text-[#F0FDF4] hover:bg-[#15803D]"
              }`}
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              Assessment Workbench
            </button>

            <button
              type="button"
              onClick={() => {
                setWorkspaceView("registry");
                void refreshRegistry();
              }}
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                workspaceView === "registry"
                  ? "bg-[#4ADE80] text-[#052E16] font-semibold"
                  : "bg-[#15803D]/50 text-[#F0FDF4] hover:bg-[#15803D]"
              }`}
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              Inspection Registry
              <span
                className={`ml-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  workspaceView === "registry"
                    ? "bg-[#052E16] text-[#4ADE80]"
                    : "bg-[#052E16]/60 text-[#BBF7D0]"
                }`}
              >
                {registrySummary.total_inspections}
              </span>
            </button>

            {workspaceView === "workbench" && (
              <button
                type="button"
                onClick={handleClearForm}
                className="rounded-[8px] border border-[#BBF7D0]/35 bg-transparent hover:bg-white/10 px-3 py-1.5 text-[12px] font-medium text-[#BBF7D0] transition cursor-pointer"
              >
                Reset Form
              </button>
            )}
          </nav>
        </div>
      </header>

      {workspaceView === "registry" ? (
        <RegistryView
          records={registryRecords}
          summary={registrySummary}
          onOpenRecord={handleOpenSavedRecord}
          onDeleteRecord={handleDeleteSavedRecord}
          onNewAssessment={() => setWorkspaceView("workbench")}
        />
      ) : (
        /* Main Workspace Grid: max-width 1360px, 24px gap, 42% / 58% desktop split */
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] gap-6 items-start">
          {/* LEFT COLUMN (42%): Field Inspection Data Entry Form */}
          <section className="no-print" aria-label="Field Inspection Data Entry">
            <form onSubmit={handleSubmit} className="mc-card overflow-hidden">
              <div className="border-b border-[#BBF7D0] bg-white px-5 py-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
                    <h1 className="text-[20px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#15803D]">
                      Field Inspection Input
                    </h1>
                  </div>

                  <div
                    className="inline-flex rounded-[8px] border border-[#BBF7D0] bg-[#F0FDF4] p-0.5 text-[12px]"
                    role="group"
                    aria-label="Input format mode"
                  >
                    <button
                      type="button"
                      onClick={() => setInputMode("form")}
                      aria-pressed={inputMode === "form"}
                      className={`px-2.5 py-1 rounded-[6px] font-medium transition cursor-pointer ${
                        inputMode === "form"
                          ? "bg-[#15803D] text-white"
                          : "text-[#052E16] hover:bg-[#BBF7D0]/60"
                      }`}
                    >
                      Guided Form
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRawJsonText(JSON.stringify(formData, null, 2));
                        setInputMode("json");
                      }}
                      aria-pressed={inputMode === "json"}
                      className={`px-2.5 py-1 rounded-[6px] font-medium transition cursor-pointer ${
                        inputMode === "json"
                          ? "bg-[#15803D] text-white"
                          : "text-[#052E16] hover:bg-[#BBF7D0]/60"
                      }`}
                    >
                      Raw JSON
                    </button>
                  </div>
                </div>

                {/* Real-Time Completeness Indicator Pill + Progress Bar */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BBF7D0] px-3 py-1 text-[12px] font-medium text-[#052E16]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      {liveCompleteness.label}
                    </span>
                    <span className="text-[12px] text-[#15803D] font-medium">
                      Schema Gate
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full rounded-full bg-[#BBF7D0] overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-[#4ADE80] transition-all duration-200"
                      style={{
                        width: `${Math.round((liveCompleteness.supplied / liveCompleteness.total) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Focusable Error Summary */}
                {validationErrors.length > 0 && (
                  <div
                    ref={errorSummaryRef}
                    role="alert"
                    tabIndex={-1}
                    aria-labelledby="validation-error-summary-title"
                    className="rounded-[10px] border border-[#EF4444] bg-[#FEE2E2] p-3.5 text-[13px] text-[#991B1B] space-y-1.5 focus:outline-none focus:ring-2 focus:ring-[#EF4444]"
                  >
                    <div
                      id="validation-error-summary-title"
                      className="flex items-center gap-1.5 font-semibold"
                    >
                      <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Completeness Gate Rejected Input
                    </div>
                    <ul className="list-disc pl-5 space-y-0.5">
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
                    className="rounded-[10px] border border-[#EF4444] bg-[#FEE2E2] p-3 text-[13px] text-[#991B1B] flex items-center gap-2"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{apiError}</span>
                  </div>
                )}

                {inputMode === "json" ? (
                  <div className="space-y-2">
                    <label
                      htmlFor="raw-json-editor"
                      className="block text-[13px] font-medium text-[#15803D]"
                    >
                      Raw Inspection JSON Payload
                    </label>
                    <textarea
                      id="raw-json-editor"
                      value={rawJsonText}
                      onChange={(e) => setRawJsonText(e.target.value)}
                      rows={20}
                      spellCheck={false}
                      className="w-full rounded-[8px] border border-[#BBF7D0] bg-[#052E16] p-3.5 font-mono-code text-[12px] leading-relaxed text-[#F0FDF4] focus:outline-none focus:border-[#4ADE80] focus:ring-2 focus:ring-[#4ADE80]/30"
                    />
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* 1. Identification */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#BBF7D0]/60 pb-1">
                        <h2 className="text-[13px] font-semibold uppercase tracking-[0.02em] text-[#15803D]">
                          1. Identification
                        </h2>
                        <span className="text-[12px] font-medium text-[#15803D]">Mandatory</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="field-tree_id"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
                          >
                            Tree ID <span className="text-[#991B1B]">*</span>
                          </label>
                          <input
                            id="field-tree_id"
                            type="text"
                            placeholder="MNG-001"
                            value={formData.tree_id ?? ""}
                            onChange={(e) => updateField("tree_id", e.target.value)}
                            onBlur={() => markTouched("tree_id")}
                            aria-invalid={Boolean(inlineErrors.tree_id)}
                            aria-describedby={inlineErrors.tree_id ? "error-tree_id" : undefined}
                            className="mc-input w-full px-3 py-2 font-mono-code"
                          />
                          {inlineErrors.tree_id && (
                            <p id="error-tree_id" className="mt-1 text-[12px] text-[#991B1B]">
                              {inlineErrors.tree_id}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="field-species"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
                          >
                            Species <span className="text-[#991B1B]">*</span>
                          </label>
                          <input
                            id="field-species"
                            type="text"
                            list="mangrove-species-list"
                            placeholder="Select or enter species"
                            value={formData.species ?? ""}
                            onChange={(e) => updateField("species", e.target.value)}
                            onBlur={() => markTouched("species")}
                            aria-invalid={Boolean(inlineErrors.species)}
                            aria-describedby={inlineErrors.species ? "error-species" : undefined}
                            className="mc-input w-full px-3 py-2"
                          />
                          <datalist id="mangrove-species-list">
                            {MANGROVE_TAXONOMY_DB.map((sp) => (
                              <option key={sp.scientific_name} value={sp.scientific_name}>
                                {sp.common_name} ({sp.local_name})
                              </option>
                            ))}
                          </datalist>
                          {inlineErrors.species && (
                            <p id="error-species" className="mt-1 text-[12px] text-[#991B1B]">
                              {inlineErrors.species}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Site & Geospatial Context */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#BBF7D0]/60 pb-1">
                        <h2 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.02em] text-[#15803D]">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          Site & Plot Context
                        </h2>
                        <span className="text-[12px] text-[#15803D]">Optional</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label
                            htmlFor="field-site_name"
                            className="block text-[12px] font-medium text-[#15803D] mb-1"
                          >
                            Site / Reserve
                          </label>
                          <input
                            id="field-site_name"
                            type="text"
                            placeholder="e.g., Tanjung Piai"
                            value={formData.site_name ?? ""}
                            onChange={(e) => updateField("site_name", e.target.value || null)}
                            className="mc-input w-full px-2.5 py-1.5 text-[13px]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-plot_code"
                            className="block text-[12px] font-medium text-[#15803D] mb-1"
                          >
                            Plot / Transect
                          </label>
                          <input
                            id="field-plot_code"
                            type="text"
                            placeholder="e.g., PLOT-A2"
                            value={formData.plot_code ?? ""}
                            onChange={(e) => updateField("plot_code", e.target.value || null)}
                            className="mc-input w-full px-2.5 py-1.5 text-[13px]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-coordinates"
                            className="block text-[12px] font-medium text-[#15803D] mb-1"
                          >
                            GPS (Lat, Lng)
                          </label>
                          <input
                            id="field-coordinates"
                            type="text"
                            placeholder="1.267, 103.511"
                            value={formData.coordinates ?? ""}
                            onChange={(e) => updateField("coordinates", e.target.value || null)}
                            className="mc-input w-full px-2.5 py-1.5 text-[13px] font-mono-code"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 2. Overall Health Status */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-[#BBF7D0]/60 pb-1">
                        <h2 className="text-[13px] font-semibold uppercase tracking-[0.02em] text-[#15803D]">
                          2. Reported Tree Condition
                        </h2>
                        <span className="text-[12px] font-medium text-[#15803D]">Mandatory</span>
                      </div>
                      <div
                        id="field-tree_condition"
                        role="radiogroup"
                        aria-label="Reported Tree Condition"
                        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                      >
                        {CONDITION_OPTIONS.map((cond) => {
                          const selected = (formData.tree_condition ?? "").toUpperCase() === cond;
                          return (
                            <button
                              key={cond}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => updateField("tree_condition", cond)}
                              className={`rounded-[8px] border py-2 text-[12px] font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4ADE80] ${
                                selected
                                  ? `${semanticConditionBadge(cond)} ring-2 ring-[#4ADE80]/60`
                                  : "border-[#BBF7D0] bg-[#F0FDF4] text-[#052E16] hover:bg-[#BBF7D0]/50"
                              }`}
                            >
                              {cond}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3. Sub-Systems */}
                    <div id="field-sub_systems" className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#BBF7D0]/60 pb-1">
                        <h2 className="text-[13px] font-semibold uppercase tracking-[0.02em] text-[#15803D]">
                          3. Sub-System Observations
                        </h2>
                        <span className="text-[12px] text-[#15803D]">Min. 1 required</span>
                      </div>
                      {inlineErrors.sub_systems && (
                        <p className="text-[12px] text-[#991B1B]">{inlineErrors.sub_systems}</p>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="field-root_condition"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
                          >
                            Root Condition
                          </label>
                          <input
                            id="field-root_condition"
                            type="text"
                            placeholder="e.g., Partially exposed roots observed"
                            value={formData.root_condition ?? ""}
                            onChange={(e) => updateField("root_condition", e.target.value || null)}
                            className="mc-input w-full px-3 py-2"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-leaf_condition"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
                          >
                            Leaf / Canopy Condition
                          </label>
                          <input
                            id="field-leaf_condition"
                            type="text"
                            placeholder="e.g., Healthy"
                            value={formData.leaf_condition ?? ""}
                            onChange={(e) => updateField("leaf_condition", e.target.value || null)}
                            className="mc-input w-full px-3 py-2"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-soil_condition"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
                          >
                            Soil Condition
                          </label>
                          <input
                            id="field-soil_condition"
                            type="text"
                            placeholder="Leave blank if Not Recorded"
                            value={formData.soil_condition ?? ""}
                            onChange={(e) => updateField("soil_condition", e.target.value || null)}
                            className="mc-input w-full px-3 py-2"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-water_condition"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
                          >
                            Water Condition
                          </label>
                          <input
                            id="field-water_condition"
                            type="text"
                            placeholder="Leave blank if Not Recorded"
                            value={formData.water_condition ?? ""}
                            onChange={(e) => updateField("water_condition", e.target.value || null)}
                            className="mc-input w-full px-3 py-2"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4. Stressors & Observations */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#BBF7D0]/60 pb-1">
                        <h2 className="text-[13px] font-semibold uppercase tracking-[0.02em] text-[#15803D]">
                          4. Stressors & Field Notes
                        </h2>
                        <span className="text-[12px] text-[#15803D]">Optional</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="field-signs_of_erosion"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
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
                            onChange={(e) =>
                              updateField("signs_of_erosion", e.target.value || null)
                            }
                            className="mc-input w-full px-3 py-2"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-physical_damage"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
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
                            onChange={(e) =>
                              updateField("physical_damage", e.target.value || null)
                            }
                            className="mc-input w-full px-3 py-2"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="field-observations"
                          className="block text-[13px] font-medium text-[#15803D] mb-1"
                        >
                          Additional Field Observations
                        </label>
                        <textarea
                          id="field-observations"
                          rows={2}
                          placeholder="Free-text observations (parsed for keywords without extrapolating severity)"
                          value={formData.observations ?? ""}
                          onChange={(e) => updateField("observations", e.target.value || null)}
                          className="mc-input w-full px-3 py-2"
                        />
                      </div>
                    </div>

                    {/* 5. Morphometrics & Metadata */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#BBF7D0]/60 pb-1">
                        <h2 className="text-[13px] font-semibold uppercase tracking-[0.02em] text-[#15803D]">
                          5. Morphometrics & Metadata
                        </h2>
                        <span className="text-[12px] text-[#15803D]">Optional</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label
                            htmlFor="field-height_m"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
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
                            className="mc-input w-full px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-trunk_diameter_cm"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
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
                            className="mc-input w-full px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-inspection_date"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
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
                            className="mc-input w-full px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="field-inspector_name"
                            className="block text-[13px] font-medium text-[#15803D] mb-1"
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
                            className="mc-input w-full px-2.5 py-2"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Synthesis Engine Selector */}
                <div className="rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[13px] font-medium text-[#15803D]">
                      <Sparkles className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                      AI Synthesis Engine
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#052E16]">
                      <span
                        className={`px-2 py-0.5 rounded-full border ${
                          providerStatus.gemini
                            ? "bg-[#BBF7D0] border-[#4ADE80] text-[#052E16]"
                            : "bg-white border-[#BBF7D0] text-[#052E16]/60"
                        }`}
                      >
                        Gemini {providerStatus.gemini ? "Ready" : "No Env"}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full border ${
                          providerStatus.openai
                            ? "bg-[#BBF7D0] border-[#4ADE80] text-[#052E16]"
                            : "bg-white border-[#BBF7D0] text-[#052E16]/60"
                        }`}
                      >
                        OpenAI {providerStatus.openai ? "Ready" : "No Env"}
                      </span>
                    </div>
                  </div>

                  <div
                    className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
                    role="radiogroup"
                    aria-label="Synthesis engine provider"
                  >
                    {(
                      [
                        { id: "auto", label: "Auto Hybrid" },
                        { id: "offline", label: "Offline Rules" },
                        { id: "gemini", label: "Gemini API" },
                        { id: "openai", label: "OpenAI API" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={provider === opt.id}
                        onClick={() => setProvider(opt.id)}
                        className={`rounded-[8px] border px-2 py-1.5 text-[12px] font-medium transition cursor-pointer ${
                          provider === opt.id
                            ? "border-[#15803D] bg-[#15803D] text-white"
                            : "border-[#BBF7D0] bg-white text-[#052E16] hover:bg-[#BBF7D0]/50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {(provider === "gemini" || provider === "openai") && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <input
                        type="password"
                        aria-label={`${provider} API key`}
                        placeholder={`Optional ${provider.toUpperCase()} API Key`}
                        value={runtimeApiKey}
                        onChange={(e) => setRuntimeApiKey(e.target.value)}
                        className="mc-input bg-white px-2.5 py-1.5 text-[12px]"
                      />
                      <input
                        type="text"
                        aria-label="Model override"
                        placeholder={
                          provider === "gemini"
                            ? "Model (gemini-2.5-flash)"
                            : "Model (gpt-4o-mini)"
                        }
                        value={modelOverride}
                        onChange={(e) => setModelOverride(e.target.value)}
                        className="mc-input bg-white px-2.5 py-1.5 text-[12px] font-mono-code"
                      />
                    </div>
                  )}

                  <label className="flex items-center gap-2 text-[12px] text-[#052E16] cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={saveToRegistry}
                      onChange={(e) => setSaveToRegistry(e.target.checked)}
                      className="h-4 w-4 rounded border-[#BBF7D0] accent-[#15803D]"
                    />
                    Persist assessment to Inspection Registry for officer sign-off & CSV export
                  </label>
                </div>

                {/* Primary CTA Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-[10px] bg-[#15803D] hover:bg-[#052E16] disabled:opacity-60 px-4 py-3 text-[14px] font-semibold text-white shadow-sm transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Generating Assessment...
                    </>
                  ) : (
                    <>
                      <Activity className="h-4 w-4" aria-hidden="true" />
                      {saveToRegistry ? "Generate & Save Assessment" : "Generate Assessment"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* RIGHT COLUMN (58%): Preliminary Risk Assessment Report & Officer Verification */}
          <section className="space-y-5" aria-label="Preliminary Risk Assessment Report">
            {result ? (
              <>
                {/* Compliance Banner */}
                <div className="rounded-[12px] bg-[#052E16] border border-[#15803D] px-5 py-4 shadow-[0_4px_16px_rgba(5,46,22,0.06)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                      <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#4ADE80]">
                        PRELIMINARY AI-GENERATED ASSESSMENT
                      </span>
                    </div>
                    <p className="text-[12px] text-[#F0FDF4] leading-[1.5]">
                      Automated Field Assessment — Sign-off by a qualified environmental or forestry
                      officer is required prior to executing physical interventions.
                    </p>
                  </div>
                  <span className="shrink-0 self-start sm:self-center rounded-full bg-[#15803D] px-3 py-1 text-[11px] font-medium text-[#BBF7D0]">
                    {result.synthesis.provider_used === "offline-deterministic"
                      ? "Deterministic Engine"
                      : `AI: ${result.synthesis.provider_used}`}
                  </span>
                </div>

                {/* 3-Column Horizontal Metric Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="mc-card p-4">
                    <div className="text-[12px] font-medium text-[#15803D] uppercase tracking-[0.02em]">
                      Condition
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-[6px] border px-2.5 py-1 text-[13px] font-semibold ${semanticConditionBadge(
                          result.assessment.assigned_condition
                        )}`}
                      >
                        {result.assessment.assigned_condition}
                      </span>
                      <span className="text-[12px] font-mono-code text-[#052E16]/75">
                        {result.validation.normalized?.tree_id}
                      </span>
                    </div>
                  </div>

                  <div className="mc-card p-4">
                    <div className="text-[12px] font-medium text-[#15803D] uppercase tracking-[0.02em]">
                      Preliminary Risk
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-[6px] border px-2.5 py-1 text-[13px] font-semibold ${semanticRiskBadge(
                          result.assessment.preliminary_risk
                        )}`}
                      >
                        {result.assessment.preliminary_risk}
                      </span>
                      <span className="text-[12px] text-[#052E16]/70 truncate">
                        {result.validation.completeness?.supplied_fields.length ?? 0}/14 Fields
                      </span>
                    </div>
                  </div>

                  <div className="mc-card p-4">
                    <div className="text-[12px] font-medium text-[#15803D] uppercase tracking-[0.02em]">
                      Follow-Up Interval
                    </div>
                    <div className="mt-2 text-[16px] font-semibold text-[#052E16]">
                      {extractShortFollowUp(result.assessment.reinspection_interval)}
                    </div>
                    <div className="text-[12px] text-[#15803D] truncate">
                      {result.synthesis.guardrail_audit.banner_present &&
                      result.synthesis.guardrail_audit.unfabricated_missing_fields_verified
                        ? "Guardrails Verified"
                        : "Review Warnings"}
                    </div>
                  </div>
                </div>

                {/* Officer Verification & Sign-Off Bar (Commercial Workflow) */}
                {activeRecordMeta && (
                  <div className="no-print mc-card p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                        <span className="text-[13px] font-semibold text-[#052E16]">
                          Environmental Officer Sign-Off
                        </span>
                      </div>
                      {activeRecordMeta.verification_status === "verified" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#BBF7D0] border border-[#4ADE80] px-3 py-0.5 text-[12px] font-semibold text-[#052E16]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                          Verified by {activeRecordMeta.verified_by}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#F59E0B] px-3 py-0.5 text-[12px] font-semibold text-[#92400E]">
                          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                          Pending Field Officer Verification
                        </span>
                      )}
                    </div>

                    {activeRecordMeta.verification_status === "verified" ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#052E16]/85 bg-[#F0FDF4] rounded-[8px] border border-[#BBF7D0] px-3 py-2">
                        <div>
                          <span>
                            Signed off{" "}
                            {activeRecordMeta.verified_at
                              ? `on ${new Date(activeRecordMeta.verified_at).toLocaleString()}`
                              : ""}
                            .
                          </span>
                          {activeRecordMeta.verification_notes && (
                            <span className="block mt-0.5 italic">
                              Note: {activeRecordMeta.verification_notes}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={verifying}
                          onClick={() => void handleVerificationUpdate("pending_review")}
                          className="rounded-[6px] border border-[#15803D] bg-white hover:bg-[#BBF7D0] px-2.5 py-1 text-[12px] font-medium text-[#15803D] transition cursor-pointer"
                        >
                          Reopen Review
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-2">
                        <input
                          type="text"
                          aria-label="Verifying officer name"
                          placeholder="Officer Name / License ID"
                          value={officerName}
                          onChange={(e) => setOfficerName(e.target.value)}
                          className="mc-input px-3 py-1.5 text-[12px]"
                        />
                        <input
                          type="text"
                          aria-label="Field verification notes"
                          placeholder="Optional verification notes..."
                          value={verificationNotes}
                          onChange={(e) => setVerificationNotes(e.target.value)}
                          className="mc-input px-3 py-1.5 text-[12px]"
                        />
                        <button
                          type="button"
                          disabled={verifying}
                          onClick={() => void handleVerificationUpdate("verified")}
                          className="rounded-[8px] bg-[#15803D] hover:bg-[#052E16] disabled:opacity-60 px-3.5 py-1.5 text-[12px] font-semibold text-white transition cursor-pointer whitespace-nowrap"
                        >
                          {verifying ? "Saving..." : "Approve & Sign Off"}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {result.synthesis.fallback_reason && (
                  <div className="no-print rounded-[10px] border border-[#F59E0B] bg-[#FEF3C7] px-4 py-2.5 text-[12px] text-[#92400E] flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{result.synthesis.fallback_reason}</span>
                  </div>
                )}

                {/* Preliminary Report Document Panel */}
                <div className="mc-card overflow-hidden">
                  <div className="no-print border-b border-[#BBF7D0] bg-[#F0FDF4]/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "report"}
                        onClick={() => setActiveTab("report")}
                        className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                          activeTab === "report"
                            ? "bg-[#15803D] text-white"
                            : "text-[#052E16] hover:bg-[#BBF7D0]"
                        }`}
                      >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        Assessment Report
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "pipeline"}
                        onClick={() => setActiveTab("pipeline")}
                        className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                          activeTab === "pipeline"
                            ? "bg-[#15803D] text-white"
                            : "text-[#052E16] hover:bg-[#BBF7D0]"
                        }`}
                      >
                        <Layers className="h-4 w-4" aria-hidden="true" />
                        Pipeline & Guardrails
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "markdown"}
                        onClick={() => setActiveTab("markdown")}
                        className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                          activeTab === "markdown"
                            ? "bg-[#15803D] text-white"
                            : "text-[#052E16] hover:bg-[#BBF7D0]"
                        }`}
                      >
                        <Code2 className="h-4 w-4" aria-hidden="true" />
                        Raw Markdown
                      </button>
                    </div>

                    {/* Export Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyMarkdown}
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#15803D] bg-white hover:bg-[#BBF7D0] px-2.5 py-1.5 text-[12px] font-medium text-[#15803D] transition cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadMarkdown}
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#15803D] bg-white hover:bg-[#BBF7D0] px-2.5 py-1.5 text-[12px] font-medium text-[#15803D] transition cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        .md
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadJson}
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#15803D] bg-white hover:bg-[#BBF7D0] px-2.5 py-1.5 text-[12px] font-medium text-[#15803D] transition cursor-pointer"
                      >
                        <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                        .json
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#15803D] bg-white hover:bg-[#BBF7D0] px-2.5 py-1.5 text-[12px] font-medium text-[#15803D] transition cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        Print / PDF
                      </button>
                    </div>
                  </div>

                  {/* Tab Panel Body */}
                  <div className="p-6">
                    {activeTab === "report" && (
                      <article className="mangrove-report">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {result.markdown_report}
                        </ReactMarkdown>
                      </article>
                    )}

                    {activeTab === "markdown" && (
                      <pre className="overflow-x-auto rounded-[10px] bg-[#052E16] p-4 font-mono-code text-[12px] leading-relaxed text-[#F0FDF4] whitespace-pre-wrap">
                        {result.markdown_report}
                      </pre>
                    )}

                    {activeTab === "pipeline" && (
                      <div className="space-y-6 text-[13px]">
                        <div>
                          <h3 className="text-[16px] font-semibold text-[#052E16] mb-1.5">
                            Completeness Gate — Injected{" "}
                            <code className="font-mono-code text-[#15803D]">missing_fields</code>{" "}
                            Array
                          </h3>
                          <p className="text-[12px] text-[#15803D] mb-2.5">
                            &ldquo;{result.validation.completeness?.guardrail_instruction}&rdquo;
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {result.validation.completeness?.missing_fields.length ? (
                              result.validation.completeness.missing_fields.map((field) => (
                                <span
                                  key={field}
                                  className="rounded-[6px] border border-[#F59E0B] bg-[#FEF3C7] px-2.5 py-0.5 font-mono-code text-[12px] text-[#92400E]"
                                >
                                  {field}
                                </span>
                              ))
                            ) : (
                              <span className="rounded-[6px] border border-[#4ADE80] bg-[#BBF7D0] px-3 py-1 text-[12px] font-medium text-[#052E16]">
                                All 14 schema fields supplied (0 missing)
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-[16px] font-semibold text-[#052E16] mb-2">
                            Deterministic Stressor Keyword Parser
                          </h3>
                          {result.validation.parsed_keywords.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {result.validation.parsed_keywords.map((hit, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-[6px] border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 text-[12px] text-[#052E16]"
                                >
                                  <strong className="font-mono-code text-[#15803D]">
                                    {hit.keyword}
                                  </strong>{" "}
                                  <span className="text-[#052E16]/75">
                                    ({hit.category} · {hit.source_field})
                                  </span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[13px] text-[#052E16]/75">
                              No stressor keywords matched.
                            </p>
                          )}
                        </div>

                        <div>
                          <h3 className="text-[16px] font-semibold text-[#052E16] mb-2">
                            Rule Engine Alignment & Taxonomy Match
                          </h3>
                          <div className="rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 space-y-1.5 text-[13px]">
                            <div>
                              <strong>Alignment:</strong> {result.rules.alignment_note}
                            </div>
                            <div>
                              <strong>Taxonomy Match:</strong>{" "}
                              <em>{result.validation.normalized?.taxonomy.scientific_name}</em> (
                              {result.validation.normalized?.taxonomy.match_status})
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-[16px] font-semibold text-[#052E16] mb-2">
                            Post-Synthesis Hallucination & Compliance Audit
                          </h3>
                          <ul className="space-y-1.5 text-[13px]">
                            <li>
                              • Mandatory Compliance Banner:{" "}
                              <strong className="text-[#15803D]">
                                {result.synthesis.guardrail_audit.banner_present ? "PASS" : "FAIL"}
                              </strong>
                            </li>
                            <li>
                              • Mandatory Disclaimer Footer:{" "}
                              <strong className="text-[#15803D]">
                                {result.synthesis.guardrail_audit.disclaimer_present
                                  ? "PASS"
                                  : "FAIL"}
                              </strong>
                            </li>
                            <li>
                              • Unfabricated Missing Fields:{" "}
                              <strong className="text-[#15803D]">
                                {result.synthesis.guardrail_audit
                                  .unfabricated_missing_fields_verified
                                  ? "PASS"
                                  : "FAIL"}
                              </strong>
                            </li>
                            <li>
                              • Epistemic Probabilistic Hedging:{" "}
                              <strong className="text-[#15803D]">
                                {result.synthesis.guardrail_audit.epistemic_hedging_verified
                                  ? "PASS"
                                  : "FAIL"}
                              </strong>
                            </li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-[16px] font-semibold text-[#052E16] mb-2">
                            Prompt Orchestration Payload (Layer 3 Input)
                          </h3>
                          <pre className="overflow-x-auto rounded-[10px] bg-[#052E16] p-3.5 font-mono-code text-[11px] text-[#F0FDF4] whitespace-pre-wrap max-h-80">
                            {result.synthesis.prompt_system_instruction +
                              "\n\n--- USER PAYLOAD ---\n" +
                              result.synthesis.prompt_user_payload}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-5">
                <div className="rounded-[12px] bg-[#052E16] border border-[#15803D] px-5 py-4 shadow-[0_4px_16px_rgba(5,46,22,0.06)]">
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldCheck className="h-4 w-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                    <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#4ADE80]">
                      PRELIMINARY AI-GENERATED ASSESSMENT
                    </span>
                  </div>
                  <p className="text-[12px] text-[#F0FDF4] leading-[1.5]">
                    Assessments are generated exclusively from your submitted field inspection
                    inputs and logged to the BakauRadar Inspection Registry for officer review.
                  </p>
                </div>

                <div className="mc-card p-6 space-y-5">
                  {loading ? (
                    <div className="py-8 flex flex-col items-center justify-center gap-3 text-[#15803D]">
                      <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                      <p className="text-[14px] font-medium">
                        Running 4-layer validation, deterministic rules, and synthesis...
                      </p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h2 className="text-[18px] font-semibold text-[#052E16]">
                          Ready for Field Inspection Input
                        </h2>
                        <p className="mt-1 text-[13px] text-[#15803D]">
                          Enter specimen observations on the left (or switch to Raw JSON) and click{" "}
                          <strong>Generate &amp; Save Assessment</strong> to generate a report.
                        </p>
                      </div>

                      <div className="rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] p-4 space-y-2.5">
                        <div className="text-[12px] font-semibold uppercase tracking-[0.03em] text-[#15803D]">
                          Live Completeness Gate Readiness
                        </div>
                        <ul className="space-y-2 text-[13px]">
                          <li className="flex items-center justify-between gap-2">
                            <span>1. Tree ID (`MNG-XXX` format)</span>
                            <span
                              className={`rounded-[6px] px-2 py-0.5 text-[11px] font-semibold ${
                                /^MNG-\d{3,}$/i.test(String(formData.tree_id ?? "").trim())
                                  ? "bg-[#BBF7D0] text-[#052E16]"
                                  : "bg-white border border-[#BBF7D0] text-[#052E16]/70"
                              }`}
                            >
                              {/^MNG-\d{3,}$/i.test(String(formData.tree_id ?? "").trim())
                                ? "Ready"
                                : "Required"}
                            </span>
                          </li>
                          <li className="flex items-center justify-between gap-2">
                            <span>2. Mangrove Species</span>
                            <span
                              className={`rounded-[6px] px-2 py-0.5 text-[11px] font-semibold ${
                                isFieldFilled(formData.species)
                                  ? "bg-[#BBF7D0] text-[#052E16]"
                                  : "bg-white border border-[#BBF7D0] text-[#052E16]/70"
                              }`}
                            >
                              {isFieldFilled(formData.species) ? "Ready" : "Required"}
                            </span>
                          </li>
                          <li className="flex items-center justify-between gap-2">
                            <span>3. Overall Reported Tree Condition</span>
                            <span
                              className={`rounded-[6px] px-2 py-0.5 text-[11px] font-semibold ${
                                isFieldFilled(formData.tree_condition)
                                  ? "bg-[#BBF7D0] text-[#052E16]"
                                  : "bg-white border border-[#BBF7D0] text-[#052E16]/70"
                              }`}
                            >
                              {isFieldFilled(formData.tree_condition)
                                ? String(formData.tree_condition).toUpperCase()
                                : "Required"}
                            </span>
                          </li>
                          <li className="flex items-center justify-between gap-2">
                            <span>4. At Least One Sub-System Observation</span>
                            <span
                              className={`rounded-[6px] px-2 py-0.5 text-[11px] font-semibold ${
                                isFieldFilled(formData.root_condition) ||
                                isFieldFilled(formData.leaf_condition) ||
                                isFieldFilled(formData.soil_condition) ||
                                isFieldFilled(formData.water_condition)
                                  ? "bg-[#BBF7D0] text-[#052E16]"
                                  : "bg-white border border-[#BBF7D0] text-[#052E16]/70"
                              }`}
                            >
                              {isFieldFilled(formData.root_condition) ||
                              isFieldFilled(formData.leaf_condition) ||
                              isFieldFilled(formData.soil_condition) ||
                              isFieldFilled(formData.water_condition)
                                ? "Ready"
                                : "Required"}
                            </span>
                          </li>
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </section>
        </main>
      )}
    </div>
    </div>
  );
}
