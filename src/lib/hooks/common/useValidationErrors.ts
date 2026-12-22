import { useMemo } from "react";
import type { RawInspectionInput } from "@/lib/mangrovecare/types";

interface ValidationError {
  field: string;
  message: string;
}

interface InlineErrors {
  [key: string]: string;
}

export function useValidationErrors(
  validationErrors: ValidationError[],
  touchedFields: Record<string, boolean>,
  formData: RawInspectionInput
): InlineErrors {
  return useMemo(() => {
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
}
