import { useCallback, useState } from "react";
import type { AssessmentRecord, VerificationStatus } from "@/lib/mangrovecare/types";

export interface ActiveRecordMeta {
  id: string;
  verification_status: VerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  verification_notes: string | null;
}

interface UseVerificationReturn {
  activeRecordMeta: ActiveRecordMeta | null;
  officerName: string;
  verificationNotes: string;
  verifying: boolean;
  verificationError: string | null;
  setActiveRecordMeta: (meta: ActiveRecordMeta | null) => void;
  setOfficerName: (name: string) => void;
  setVerificationNotes: (notes: string) => void;
  updateVerificationStatus: (nextStatus: VerificationStatus, onRefresh: () => Promise<void>) => Promise<void>;
  clearVerification: () => void;
}

export function useVerification(): UseVerificationReturn {
  const [activeRecordMeta, setActiveRecordMeta] = useState<ActiveRecordMeta | null>(null);
  const [officerName, setOfficerName] = useState<string>("");
  const [verificationNotes, setVerificationNotes] = useState<string>("");
  const [verifying, setVerifying] = useState<boolean>(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  const updateVerificationStatus = useCallback(
    async (nextStatus: VerificationStatus, onRefresh: () => Promise<void>) => {
      if (!activeRecordMeta) return;
      setVerifying(true);
      setVerificationError(null);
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
          setVerificationError(err.error || "Failed to update verification status.");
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
        await onRefresh();
      } catch (err) {
        setVerificationError(err instanceof Error ? err.message : "Failed to update verification status.");
      } finally {
        setVerifying(false);
      }
    },
    [activeRecordMeta, officerName, verificationNotes]
  );

  const clearVerification = useCallback(() => {
    setActiveRecordMeta(null);
    setOfficerName("");
    setVerificationNotes("");
    setVerificationError(null);
  }, []);

  return {
    activeRecordMeta,
    officerName,
    verificationNotes,
    verifying,
    verificationError,
    setActiveRecordMeta,
    setOfficerName,
    setVerificationNotes,
    updateVerificationStatus,
    clearVerification,
  };
}
