import { useCallback, useMemo, useState } from "react";
import type { RawInspectionInput, TreeCondition } from "@/lib/mangrovecare/types";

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

export const CONDITION_OPTIONS: TreeCondition[] = ["HEALTHY", "FAIR", "POOR", "CRITICAL"];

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

interface UseAssessmentFormReturn {
  formData: RawInspectionInput;
  rawJsonText: string;
  touchedFields: Record<string, boolean>;
  liveCompleteness: { supplied: number; total: number; label: string };
  updateField: <K extends keyof RawInspectionInput>(key: K, value: RawInspectionInput[K]) => void;
  markTouched: (field: string) => void;
  setRawJsonText: (text: string) => void;
  clearForm: () => void;
}

export function useAssessmentForm(): UseAssessmentFormReturn {
  const [formData, setFormData] = useState<RawInspectionInput>(EMPTY_FORM);
  const [rawJsonText, setRawJsonText] = useState<string>(JSON.stringify(EMPTY_FORM, null, 2));
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  const liveCompleteness = useMemo(() => computeLiveCompleteness(formData), [formData]);

  const updateField = useCallback<UseAssessmentFormReturn["updateField"]>((key, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [key]: value };
      setRawJsonText(JSON.stringify(updated, null, 2));
      return updated;
    });
  }, []);

  const markTouched = useCallback((field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  }, []);

  const clearForm = useCallback(() => {
    setFormData(EMPTY_FORM);
    setRawJsonText(JSON.stringify(EMPTY_FORM, null, 2));
    setTouchedFields({});
  }, []);

  return {
    formData,
    rawJsonText,
    touchedFields,
    liveCompleteness,
    updateField,
    markTouched,
    setRawJsonText,
    clearForm,
  };
}
