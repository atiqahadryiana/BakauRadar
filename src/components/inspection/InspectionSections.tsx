"use client";

import React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import PhotoUpload from "@/components/inspection/PhotoUpload";
import SpeciesCombobox from "@/components/inspection/SpeciesCombobox";
import TreeIdInput from "@/components/inspection/TreeIdInput";
import type { RawInspectionInput } from "@/lib/mangrovecare/types";
import { getInputStyles, handleInputBlur, handleInputFocus } from "./formStyles";
import { CONDITION_OPTIONS, semanticConditionBadge } from "./inspectionDefaults";

type UpdateFieldFn = <K extends keyof RawInspectionInput>(
  key: K,
  value: RawInspectionInput[K]
) => void;

const SECTION_HEADING_STYLE: React.CSSProperties = {
  fontSize: "11px",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "#374151",
};

const LABEL_STYLE: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  color: "#374151",
};

function MandatoryBadge() {
  return (
    <span
      className="px-2.5 py-1"
      style={{
        borderRadius: "6px",
        backgroundColor: "#FEE2E2",
        border: "1px solid #FCA5A5",
        fontSize: "11px",
        fontWeight: 600,
        color: "#991B1B",
      }}
    >
      MANDATORY
    </span>
  );
}

function OptionalToggleBadge({ isOpen }: { isOpen: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="px-2.5 py-1"
        style={{
          borderRadius: "6px",
          backgroundColor: "#F3F4F6",
          border: "1px solid #D1D5DB",
          fontSize: "11px",
          fontWeight: 600,
          color: "#6B7280",
        }}
      >
        OPTIONAL
      </span>
      {isOpen ? (
        <ChevronUp className="h-4 w-4" style={{ color: "#6B7280" }} />
      ) : (
        <ChevronDown className="h-4 w-4" style={{ color: "#6B7280" }} />
      )}
    </div>
  );
}

export function IdentificationSection({
  formData,
  inlineErrors,
  updateField,
  markTouched,
}: {
  formData: RawInspectionInput;
  inlineErrors: Record<string, string>;
  updateField: UpdateFieldFn;
  markTouched: (field: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3" style={{ borderBottom: "1px solid #E5E7EB" }}>
        <h2 style={SECTION_HEADING_STYLE}>1. Identification</h2>
        <MandatoryBadge />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="field-tree_id" className="block mb-1.5" style={LABEL_STYLE}>
            Tree ID <span style={{ color: "#EF4444" }}>*</span>
          </label>
          <TreeIdInput
            id="field-tree_id"
            value={formData.tree_id ?? ""}
            onChange={(full) => updateField("tree_id", full)}
            onBlur={() => markTouched("tree_id")}
            error={Boolean(inlineErrors.tree_id)}
          />
          {inlineErrors.tree_id && (
            <p id="error-tree_id" style={{ marginTop: "6px", fontSize: "12px", color: "#EF4444" }}>
              {inlineErrors.tree_id}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="field-species" className="block mb-1.5" style={LABEL_STYLE}>
            Species <span style={{ color: "#EF4444" }}>*</span>
          </label>
          <SpeciesCombobox
            id="field-species"
            value={formData.species ?? ""}
            onChange={(v) => updateField("species", v)}
            onBlur={() => markTouched("species")}
            error={Boolean(inlineErrors.species)}
          />
          {inlineErrors.species && (
            <p id="error-species" style={{ marginTop: "6px", fontSize: "12px", color: "#EF4444" }}>
              {inlineErrors.species}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ReportedConditionSection({
  treeCondition,
  updateField,
}: {
  treeCondition: string | null | undefined;
  updateField: UpdateFieldFn;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3" style={{ borderBottom: "1px solid #E5E7EB" }}>
        <h2 style={SECTION_HEADING_STYLE}>2. Reported Tree Condition</h2>
        <MandatoryBadge />
      </div>
      <div
        id="field-tree_condition"
        role="radiogroup"
        aria-label="Reported Tree Condition"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {CONDITION_OPTIONS.map((cond) => {
          const selected = (treeCondition ?? "").toUpperCase() === cond;
          const colors = semanticConditionBadge(cond);
          return (
            <button
              key={cond}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => updateField("tree_condition", cond)}
              style={{
                borderRadius: "10px",
                border: `2px solid ${selected ? colors.border : "#D1D5DB"}`,
                backgroundColor: selected ? colors.bg : "#FFFFFF",
                color: selected ? colors.text : "#374151",
                padding: "12px 8px",
                fontSize: "13px",
                fontWeight: 600,
                transition: "all 150ms cubic-bezier(0.4, 0, 0.2, 1)",
                cursor: "pointer",
                minHeight: "44px",
              }}
              onMouseEnter={(e) => {
                if (!selected) {
                  e.currentTarget.style.backgroundColor = "#F9FAFB";
                  e.currentTarget.style.borderColor = "#9CA3AF";
                }
              }}
              onMouseLeave={(e) => {
                if (!selected) {
                  e.currentTarget.style.backgroundColor = "#FFFFFF";
                  e.currentTarget.style.borderColor = "#D1D5DB";
                }
              }}
            >
              {cond}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const SUBSYSTEM_FIELDS: Array<{
  key: "root_condition" | "leaf_condition" | "soil_condition" | "water_condition";
  label: string;
  placeholder: string;
}> = [
  { key: "root_condition", label: "Root Condition", placeholder: "e.g., Partially exposed roots observed" },
  { key: "leaf_condition", label: "Leaf / Canopy Condition", placeholder: "e.g., Healthy" },
  { key: "soil_condition", label: "Soil Condition", placeholder: "Leave blank if Not Recorded" },
  { key: "water_condition", label: "Water Condition", placeholder: "Leave blank if Not Recorded" },
];

export function SubSystemSection({
  formData,
  updateField,
}: {
  formData: RawInspectionInput;
  updateField: UpdateFieldFn;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3" style={{ borderBottom: "1px solid #E5E7EB" }}>
        <h2 style={SECTION_HEADING_STYLE}>3. Sub-System Observations</h2>
        <span
          style={{
            fontSize: "11px",
            fontWeight: 600,
            color: "#6B7280",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Min. 1 required
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {SUBSYSTEM_FIELDS.map(({ key, label, placeholder }) => (
          <div key={key}>
            <label htmlFor={`field-${key}`} className="block mb-1.5" style={LABEL_STYLE}>
              {label}
            </label>
            <input
              id={`field-${key}`}
              type="text"
              placeholder={placeholder}
              value={formData[key] ?? ""}
              onChange={(e) => updateField(key, e.target.value || null)}
              style={getInputStyles()}
              onFocus={handleInputFocus}
              onBlurCapture={(e) => handleInputBlur(e, false)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StressorsSection({
  formData,
  isOpen,
  onToggle,
  updateField,
}: {
  formData: RawInspectionInput;
  isOpen: boolean;
  onToggle: () => void;
  updateField: UpdateFieldFn;
}) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between pb-3"
        style={{ borderBottom: "1px solid #E5E7EB" }}
      >
        <h2 style={SECTION_HEADING_STYLE}>4. Stressors & Field Notes</h2>
        <OptionalToggleBadge isOpen={isOpen} />
      </button>

      {isOpen && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="field-signs_of_erosion" className="block mb-1.5" style={LABEL_STYLE}>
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
              <label htmlFor="field-physical_damage" className="block mb-1.5" style={LABEL_STYLE}>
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
            <label htmlFor="field-observations" className="block mb-1.5" style={LABEL_STYLE}>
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
                height: "auto",
                padding: "12px 14px",
                resize: "vertical",
              }}
              onFocus={handleInputFocus}
              onBlurCapture={(e) => handleInputBlur(e, false)}
            />
          </div>

          <div>
            <PhotoUpload maxFiles={5} maxSizeMB={10} className="border-dashed" />
          </div>
        </div>
      )}
    </div>
  );
}

export function MorphometricsSection({
  formData,
  isOpen,
  onToggle,
  updateField,
}: {
  formData: RawInspectionInput;
  isOpen: boolean;
  onToggle: () => void;
  updateField: UpdateFieldFn;
}) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between pb-3"
        style={{ borderBottom: "1px solid #E5E7EB" }}
      >
        <h2 style={SECTION_HEADING_STYLE}>5. Morphometrics & Metadata</h2>
        <OptionalToggleBadge isOpen={isOpen} />
      </button>

      {isOpen && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="field-height_m" className="block mb-1.5" style={LABEL_STYLE}>
              Height (m)
            </label>
            <input
              id="field-height_m"
              type="number"
              step="0.1"
              min="0.1"
              placeholder="—"
              value={formData.height_m ?? ""}
              onChange={(e) => updateField("height_m", e.target.value ? Number(e.target.value) : null)}
              style={getInputStyles()}
              onFocus={handleInputFocus}
              onBlurCapture={(e) => handleInputBlur(e, false)}
            />
          </div>
          <div>
            <label htmlFor="field-trunk_diameter_cm" className="block mb-1.5" style={LABEL_STYLE}>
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
                updateField("trunk_diameter_cm", e.target.value ? Number(e.target.value) : null)
              }
              style={getInputStyles()}
              onFocus={handleInputFocus}
              onBlurCapture={(e) => handleInputBlur(e, false)}
            />
          </div>
          <div>
            <label htmlFor="field-inspection_date" className="block mb-1.5" style={LABEL_STYLE}>
              Date
            </label>
            <input
              id="field-inspection_date"
              type="date"
              value={formData.inspection_date ?? ""}
              onChange={(e) => updateField("inspection_date", e.target.value || null)}
              style={getInputStyles()}
              onFocus={handleInputFocus}
              onBlurCapture={(e) => handleInputBlur(e, false)}
            />
          </div>
          <div>
            <label htmlFor="field-inspector_name" className="block mb-1.5" style={LABEL_STYLE}>
              Inspector
            </label>
            <input
              id="field-inspector_name"
              type="text"
              placeholder="Unassigned"
              value={formData.inspector_name ?? ""}
              onChange={(e) => updateField("inspector_name", e.target.value || null)}
              style={getInputStyles()}
              onFocus={handleInputFocus}
              onBlurCapture={(e) => handleInputBlur(e, false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
