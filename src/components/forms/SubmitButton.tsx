"use client";

import React from "react";
import { Loader2, Sparkles } from "lucide-react";

interface SubmitButtonProps {
  loading: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}

export function SubmitButton({ loading, disabled = false, children }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="w-full flex items-center justify-center gap-2 rounded-[10px] bg-[#15803D] hover:bg-[#166534] active:bg-[#15803D] disabled:bg-[#BBF7D0] px-4 py-3 text-[14px] font-semibold text-white disabled:text-[#15803D] transition-colors cursor-pointer"
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {!loading && <Sparkles className="h-4 w-4" aria-hidden="true" />}
      {children}
    </button>
  );
}
