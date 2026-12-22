"use client";

import React, { useId, useRef, useState } from "react";

const SUFFIX_LENGTH = 3; // digits, e.g. "001"

interface TreeIdInputProps {
  /** Full value like "MNG-005". */
  value: string;
  onChange: (full: string) => void;
  onBlur?: () => void;
  prefix?: string; // default "MNG"
  suffixLength?: number; // default SUFFIX_LENGTH
  id?: string;
  error?: boolean;
  disabled?: boolean;
}

/** Extract the numeric suffix from a full tree-id or raw number string. */
function parseSuffix(full: string, prefix: string): string {
  const upper = full.trim().toUpperCase();
  const sep = `${prefix.toUpperCase()}-`;
  if (upper.startsWith(sep)) return upper.slice(sep.length);
  // Pasted just the digits (e.g. "045")
  if (/^\d+$/.test(upper)) return upper;
  return "";
}

export default function TreeIdInput({
  value,
  onChange,
  onBlur,
  prefix = "MNG",
  suffixLength = SUFFIX_LENGTH,
  id,
  error = false,
  disabled = false,
}: TreeIdInputProps) {
  const generatedId = useId();
  const inputId = id ?? `tree-id-${generatedId}`;
  const inputRef = useRef<HTMLInputElement>(null);

  const [localSuffix, setLocalSuffix] = useState<string>(() =>
    parseSuffix(value, prefix)
  );

  // Keep local suffix in sync when parent resets the form
  const prevValueRef = useRef(value);
  if (value !== prevValueRef.current) {
    prevValueRef.current = value;
    const parsed = parseSuffix(value, prefix);
    setLocalSuffix(parsed);
  }

  const borderColor = error ? "#EF4444" : "#D1D5DB";
  const focusRingColor = error
    ? "rgba(239,68,68,0.15)"
    : "rgba(16,185,129,0.15)";

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    // Strip non-digits
    const digits = e.target.value.replace(/\D/g, "").slice(0, suffixLength);
    setLocalSuffix(digits);
    // Always emit the full combined value (empty suffix → empty full value)
    onChange(digits ? `${prefix}-${digits}` : "");
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const raw = e.clipboardData.getData("text");
    const parsed = parseSuffix(raw, prefix);
    const digits = parsed.replace(/\D/g, "").slice(0, suffixLength);
    if (digits) {
      e.preventDefault();
      setLocalSuffix(digits);
      onChange(`${prefix}-${digits}`);
    }
  }

  function handleBlur() {
    // Auto-pad: "5" → "005"
    if (localSuffix) {
      const padded = localSuffix.padStart(suffixLength, "0");
      setLocalSuffix(padded);
      onChange(`${prefix}-${padded}`);
    }
    onBlur?.();
  }

  const baseStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    height: "44px",
    borderRadius: "10px",
    border: `1px solid ${borderColor}`,
    backgroundColor: disabled ? "#F9FAFB" : "#FFFFFF",
    transition: "border-color 150ms, box-shadow 150ms",
    overflow: "hidden",
    cursor: disabled ? "not-allowed" : "text",
    fontFamily: "var(--font-mono, ui-monospace, monospace)",
  };

  return (
    // Clicking anywhere on the pill focuses the suffix input
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      style={baseStyle}
      onClick={() => inputRef.current?.focus()}
      onFocus={(e) => {
        // Apply focus ring to wrapper
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = error ? "#EF4444" : "#10B981";
        el.style.boxShadow = `0 0 0 3px ${focusRingColor}`;
      }}
      onBlur={(e) => {
        // Remove focus ring only when focus leaves entirely
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          const el = e.currentTarget as HTMLDivElement;
          el.style.borderColor = borderColor;
          el.style.boxShadow = "none";
        }
      }}
    >
      {/* Locked prefix */}
      <span
        aria-hidden="true"
        style={{
          paddingLeft: "14px",
          paddingRight: "0",
          color: "#10B981",
          fontSize: "14px",
          fontWeight: 500,
          userSelect: "none",
          whiteSpace: "nowrap",
          flexShrink: 0,
          opacity: 0.7,
        }}
      >
        {prefix}-
      </span>

      {/* Editable suffix */}
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        inputMode="numeric"
        placeholder={"0".repeat(suffixLength)}
        value={localSuffix}
        onChange={handleChange}
        onPaste={handlePaste}
        onBlur={handleBlur}
        disabled={disabled}
        maxLength={suffixLength}
        aria-label={`${prefix} Tree ID number (digits only)`}
        style={{
          flex: 1,
          minWidth: 0,
          height: "100%",
          border: "none",
          outline: "none",
          background: "transparent",
          fontFamily: "inherit",
          fontSize: "14px",
          color: "#111827",
          paddingLeft: "2px",
          paddingRight: "14px",
        }}
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  );
}
