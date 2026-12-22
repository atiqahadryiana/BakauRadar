"use client";

import React from "react";
import { CheckCircle2, FlaskConical } from "lucide-react";

interface FormHeaderProps {
  inputMode: "form" | "json";
  onInputModeChange: (mode: "form" | "json") => void;
  completenessLabel: string;
  completenessPercent: number;
  onReset: () => void;
}

export function FormHeader({
  inputMode,
  onInputModeChange,
  completenessLabel,
  completenessPercent,
  onReset,
}: FormHeaderProps) {
  return (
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
            onClick={() => onInputModeChange("form")}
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
            onClick={() => onInputModeChange("json")}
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
            {completenessLabel}
          </span>
          <span className="text-[12px] text-[#15803D] font-medium">Schema Gate</span>
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-[#BBF7D0] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-[#4ADE80] transition-all duration-200"
            style={{
              width: `${completenessPercent}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
