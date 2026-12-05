"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  MapPin,
  Search,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type {
  AssessmentRecord,
  RegistrySummary,
  RiskLevel,
  TreeCondition,
  VerificationStatus,
} from "@/lib/mangrovecare/types";

interface RegistryViewProps {
  records: AssessmentRecord[];
  summary: RegistrySummary;
  onOpenRecord: (record: AssessmentRecord) => void;
  onDeleteRecord: (id: string) => Promise<void>;
  onNewAssessment: () => void;
}

function conditionBadge(condition: TreeCondition): string {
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

function riskBadge(risk: RiskLevel): string {
  switch (risk) {
    case "LOW":
      return "bg-[#BBF7D0] text-[#052E16] border-[#4ADE80]";
    case "MEDIUM":
      return "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]";
    case "HIGH":
      return "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]";
  }
}

export default function RegistryView({
  records,
  summary,
  onOpenRecord,
  onDeleteRecord,
  onNewAssessment,
}: RegistryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<"ALL" | RiskLevel>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | VerificationStatus>("ALL");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (riskFilter !== "ALL" && rec.pipeline.assessment.preliminary_risk !== riskFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && rec.verification_status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const norm = rec.pipeline.validation.normalized;
      const haystack = [
        norm?.tree_id,
        norm?.taxonomy.scientific_name,
        norm?.site_name,
        norm?.plot_code,
        norm?.inspector_status_label,
        rec.verified_by,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [records, riskFilter, searchQuery, statusFilter]);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await onDeleteRecord(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 py-6 space-y-6">
      {/* Portfolio KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="mc-card p-4">
          <div className="text-[12px] font-medium uppercase tracking-[0.03em] text-[#15803D]">
            Total Logged Inspections
          </div>
          <div className="mt-1.5 text-[28px] font-bold leading-[1.2] text-[#052E16]">
            {summary.total_inspections}
          </div>
          <div className="mt-1 text-[12px] text-[#052E16]/70">
            Persistent registry records
          </div>
        </div>

        <div className="mc-card p-4">
          <div className="text-[12px] font-medium uppercase tracking-[0.03em] text-[#15803D]">
            High Risk / Critical Queue
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[28px] font-bold leading-[1.2] text-[#991B1B]">
              {summary.high_risk_count}
            </span>
            <span className="text-[12px] text-[#052E16]/70">
              ({summary.critical_condition_count} critical)
            </span>
          </div>
          <div className="mt-1 text-[12px] text-[#052E16]/70">
            Urgent field intervention priority
          </div>
        </div>

        <div className="mc-card p-4">
          <div className="text-[12px] font-medium uppercase tracking-[0.03em] text-[#15803D]">
            Officer Verified
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[28px] font-bold leading-[1.2] text-[#15803D]">
              {summary.verified_count}
            </span>
            <span className="text-[12px] text-[#052E16]/70">
              / {summary.total_inspections} ({summary.pending_review_count} pending)
            </span>
          </div>
          <div className="mt-1 text-[12px] text-[#052E16]/70">
            Signed off by environmental officer
          </div>
        </div>

        <div className="mc-card p-4">
          <div className="text-[12px] font-medium uppercase tracking-[0.03em] text-[#15803D]">
            Avg. Schema Completeness
          </div>
          <div className="mt-1.5 text-[28px] font-bold leading-[1.2] text-[#052E16]">
            {summary.avg_completeness_pct}%
          </div>
          <div className="mt-1 text-[12px] text-[#052E16]/70">
            Across 14 canonical parameters
          </div>
        </div>
      </div>

      {/* Registry Controls & Table */}
      <div className="mc-card overflow-hidden">
        <div className="border-b border-[#BBF7D0] bg-white px-5 py-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-[20px] font-semibold text-[#15803D]">
              Inspection Registry & Compliance Audit Log
            </h1>
            <p className="text-[12px] text-[#052E16]/75">
              Search, audit, verify, or export field mangrove risk assessments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="h-4 w-4 text-[#15803D] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search inspections"
                placeholder="Search Tree ID, species, site..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mc-input pl-9 pr-3 py-1.5 text-[13px] w-56"
              />
            </div>

            <select
              aria-label="Filter by risk level"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as "ALL" | RiskLevel)}
              className="mc-input px-2.5 py-1.5 text-[13px]"
            >
              <option value="ALL">All Risks</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>

            <select
              aria-label="Filter by verification status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | VerificationStatus)}
              className="mc-input px-2.5 py-1.5 text-[13px]"
            >
              <option value="ALL">All Sign-Off States</option>
              <option value="pending_review">Pending Review</option>
              <option value="verified">Officer Verified</option>
            </select>

            <a
              href="/api/assessments?format=csv"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#15803D] bg-white hover:bg-[#BBF7D0] px-3 py-1.5 text-[12px] font-medium text-[#15803D] transition"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export Registry (.csv)
            </a>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-[15px] font-medium text-[#052E16]">
              No field inspections have been logged yet.
            </p>
            <p className="text-[13px] text-[#052E16]/70">
              Submit your first specimen inspection in the workbench to populate the compliance
              registry.
            </p>
            <button
              type="button"
              onClick={onNewAssessment}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#15803D] hover:bg-[#052E16] px-4 py-2 text-[13px] font-semibold text-white transition cursor-pointer"
            >
              Go to Assessment Workbench
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-[13px] text-[#052E16]/75">
            No inspection records match your current search or filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="bg-[#15803D] text-white">
                  <th className="px-4 py-3 font-medium">Tree ID</th>
                  <th className="px-4 py-3 font-medium">Species</th>
                  <th className="px-4 py-3 font-medium">Site / Plot</th>
                  <th className="px-4 py-3 font-medium">Condition</th>
                  <th className="px-4 py-3 font-medium">Risk</th>
                  <th className="px-4 py-3 font-medium">Completeness</th>
                  <th className="px-4 py-3 font-medium">Sign-Off Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec, index) => {
                  const norm = rec.pipeline.validation.normalized;
                  const comp = rec.pipeline.validation.completeness;
                  const pct = comp
                    ? Math.round((comp.supplied_fields.length / comp.total_fields) * 100)
                    : 0;
                  return (
                    <tr
                      key={rec.id}
                      className={`border-b border-[#BBF7D0] ${
                        index % 2 === 0 ? "bg-white" : "bg-[#F0FDF4]"
                      }`}
                    >
                      <td className="px-4 py-3 font-mono-code font-semibold text-[#052E16]">
                        {norm?.tree_id}
                      </td>
                      <td className="px-4 py-3 italic text-[#052E16]">
                        {norm?.taxonomy.scientific_name}
                      </td>
                      <td className="px-4 py-3 text-[#052E16]/85">
                        {norm?.site_name || norm?.plot_code ? (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                            <span>
                              {[norm?.site_name, norm?.plot_code].filter(Boolean).join(" · ")}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[#052E16]/50">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold ${conditionBadge(
                            rec.pipeline.assessment.assigned_condition
                          )}`}
                        >
                          {rec.pipeline.assessment.assigned_condition}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-[6px] border px-2 py-0.5 text-[11px] font-semibold ${riskBadge(
                            rec.pipeline.assessment.preliminary_risk
                          )}`}
                        >
                          {rec.pipeline.assessment.preliminary_risk}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#052E16]">
                        {comp?.supplied_fields.length}/{comp?.total_fields} ({pct}%)
                      </td>
                      <td className="px-4 py-3">
                        {rec.verification_status === "verified" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#BBF7D0] border border-[#4ADE80] px-2.5 py-0.5 text-[11px] font-semibold text-[#052E16]">
                            <CheckCircle2 className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                            Verified ({rec.verified_by})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#F59E0B] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                            Pending Review
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#052E16]/80 whitespace-nowrap">
                        {norm?.inspection_date ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenRecord(rec)}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[#15803D] bg-white hover:bg-[#BBF7D0] px-2.5 py-1 text-[12px] font-medium text-[#15803D] transition cursor-pointer"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          Open
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === rec.id}
                          onClick={() => void handleDelete(rec.id)}
                          aria-label={`Delete assessment ${norm?.tree_id}`}
                          className="inline-flex items-center rounded-[6px] border border-[#EF4444]/40 bg-white hover:bg-[#FEE2E2] p-1.5 text-[#991B1B] transition cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
