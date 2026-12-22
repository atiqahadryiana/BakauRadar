"use client";

import React from "react";

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function JsonEditor({ value, onChange }: JsonEditorProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor="raw-json-editor"
        className="block text-[13px] font-medium text-[#15803D]"
      >
        Raw Inspection JSON Payload
      </label>
      <textarea
        id="raw-json-editor"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={20}
        spellCheck={false}
        className="w-full rounded-[8px] border border-[#BBF7D0] bg-[#052E16] p-3.5 font-mono-code text-[12px] leading-relaxed text-[#F0FDF4] focus:outline-none focus:border-[#4ADE80] focus:ring-2 focus:ring-[#4ADE80]/30"
      />
    </div>
  );
}
