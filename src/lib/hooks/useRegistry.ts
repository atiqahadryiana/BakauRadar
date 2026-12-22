import { useCallback, useState } from "react";
import type { AssessmentRecord, RegistrySummary } from "@/lib/mangrovecare/types";

export const EMPTY_SUMMARY: RegistrySummary = {
  total_inspections: 0,
  verified_count: 0,
  pending_review_count: 0,
  high_risk_count: 0,
  critical_condition_count: 0,
  avg_completeness_pct: 0,
  by_condition: { HEALTHY: 0, FAIR: 0, POOR: 0, CRITICAL: 0 },
  by_risk: { LOW: 0, MEDIUM: 0, HIGH: 0 },
};

interface UseRegistryReturn {
  records: AssessmentRecord[];
  summary: RegistrySummary;
  loading: boolean;
  refreshRegistry: () => Promise<void>;
  deleteRecord: (id: string) => Promise<boolean>;
}

export function useRegistry(): UseRegistryReturn {
  const [records, setRecords] = useState<AssessmentRecord[]>([]);
  const [summary, setSummary] = useState<RegistrySummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState<boolean>(false);

  const refreshRegistry = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/assessments");
      if (!res.ok) return;
      const data = (await res.json()) as {
        records: AssessmentRecord[];
        summary: RegistrySummary;
      };
      setRecords(data.records ?? []);
      setSummary(data.summary ?? EMPTY_SUMMARY);
    } catch {
      // Ignore transient load error
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteRecord = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/assessments/${id}`, { method: "DELETE" });
        if (res.ok) {
          await refreshRegistry();
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    [refreshRegistry]
  );

  return {
    records,
    summary,
    loading,
    refreshRegistry,
    deleteRecord,
  };
}
