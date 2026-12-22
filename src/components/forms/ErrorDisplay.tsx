"use client";

import React from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";

interface ValidationError {
  field: string;
  message: string;
}

interface ErrorDisplayProps {
  validationErrors: ValidationError[];
  apiError: string | null;
  errorSummaryRef?: React.RefObject<HTMLDivElement>;
}

export function ErrorDisplay({ validationErrors, apiError, errorSummaryRef }: ErrorDisplayProps) {
  if (validationErrors.length === 0 && !apiError) {
    return null;
  }

  if (validationErrors.length > 0) {
    return (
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
    );
  }

  return (
    <div
      role="alert"
      className="rounded-[10px] border border-[#EF4444] bg-[#FEE2E2] p-3 text-[13px] text-[#991B1B] flex items-center gap-2"
    >
      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{apiError}</span>
    </div>
  );
}
