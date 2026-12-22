import { useCallback, useState } from "react";
import type {
  AssessmentPipelineResponse,
  RawInspectionInput,
  SynthesisProvider,
  VerificationStatus,
} from "@/lib/mangrovecare/types";

export interface AssessApiResponse extends AssessmentPipelineResponse {
  record_id?: string | null;
  verification_status?: VerificationStatus | null;
}

interface ValidationError {
  field: string;
  message: string;
}

interface UseAssessmentAPIReturn {
  result: AssessApiResponse | null;
  validationErrors: ValidationError[];
  apiError: string | null;
  loading: boolean;
  runAssessment: (payload: RawInspectionInput, options: AssessmentOptions) => Promise<void>;
  clearErrors: () => void;
}

interface AssessmentOptions {
  saveToRegistry: boolean;
  provider: SynthesisProvider;
  runtimeApiKey: string;
  modelOverride: string;
}

export function useAssessmentAPI(): UseAssessmentAPIReturn {
  const [result, setResult] = useState<AssessApiResponse | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const runAssessment = useCallback(
    async (payload: RawInspectionInput, options: AssessmentOptions) => {
      setLoading(true);
      setApiError(null);
      setValidationErrors([]);

      try {
        const res = await fetch("/api/assess", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inspection: payload,
            save: options.saveToRegistry,
            synthesis: {
              provider: options.provider,
              apiKey: options.runtimeApiKey.trim() || undefined,
              model: options.modelOverride.trim() || undefined,
            },
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          if (res.status === 422 && Array.isArray(data.validation_errors)) {
            setValidationErrors(data.validation_errors);
          }
          setApiError(data.error || "Assessment pipeline failed.");
          return;
        }

        const typed = data as AssessApiResponse;
        setResult(typed);
      } catch (err) {
        setApiError(err instanceof Error ? err.message : "Network error executing assessment.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const clearErrors = useCallback(() => {
    setApiError(null);
    setValidationErrors([]);
  }, []);

  return {
    result,
    validationErrors,
    apiError,
    loading,
    runAssessment,
    clearErrors,
  };
}
