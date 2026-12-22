"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { MANGROVE_TAXONOMY_DB } from "@/lib/mangrovecare/taxonomy";

interface SpeciesComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: boolean;
  disabled?: boolean;
}

const OPTIONS = MANGROVE_TAXONOMY_DB.map((sp) => ({
  value: sp.scientific_name,
  label: sp.local_name,          // e.g. "Bakau Minyak"
  sub: sp.scientific_name,       // italic secondary line
  common: sp.common_name,        // used for search matching
}));

export default function SpeciesCombobox({
  id,
  value,
  onChange,
  onBlur,
  error = false,
  disabled = false,
}: SpeciesComboboxProps) {
  const uid = useId();
  const inputId = id ?? `species-${uid}`;
  const listId = `species-list-${uid}`;

  const [query, setQuery] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep local query in sync when parent resets
  const prevValue = useRef(value);
  if (value !== prevValue.current) {
    prevValue.current = value;
    setQuery(value ?? "");
  }

  // Filter options by query
  const q = query.toLowerCase();
  const filtered = q
    ? OPTIONS.filter(
        (o) =>
          o.value.toLowerCase().includes(q) ||
          o.label.toLowerCase().includes(q) ||
          o.common.toLowerCase().includes(q)
      )
    : OPTIONS;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onBlur]);

  function handleSelect(val: string, label: string) {
    // Store scientific name as the form value; show "Local — Scientific"
    setQuery(label + " — " + val);
    onChange(val);
    setOpen(false);
    onBlur?.();
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setQuery(v);
    onChange(v);           // allow free-text entry
    setOpen(true);
  }

  function handleClear() {
    setQuery("");
    onChange("");
    inputRef.current?.focus();
    setOpen(true);
  }

  const borderColor = error ? "#EF4444" : focused ? "#10B981" : "#D1D5DB";
  const boxShadow = focused
    ? `0 0 0 3px ${error ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.15)"}`
    : "none";

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      {/* Input */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: "44px",
          borderRadius: "10px",
          border: `1px solid ${borderColor}`,
          backgroundColor: disabled ? "#F9FAFB" : "#FFFFFF",
          boxShadow,
          transition: "border-color 150ms, box-shadow 150ms",
          overflow: "hidden",
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder="Select or enter species"
          value={query}
          disabled={disabled}
          onChange={handleInputChange}
          onFocus={() => { setFocused(true); setOpen(true); }}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") { setOpen(false); onBlur?.(); }
            if (e.key === "ArrowDown" && filtered.length > 0) {
              e.preventDefault();
              const el = containerRef.current?.querySelector<HTMLButtonElement>("[data-option]");
              el?.focus();
            }
          }}
          style={{
            flex: 1, height: "100%", border: "none", outline: "none",
            background: "transparent", fontFamily: "inherit",
            fontSize: "14px", color: "#111827",
            paddingLeft: "14px", paddingRight: "4px",
          }}
        />
        {/* Clear button */}
        {query && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            onClick={handleClear}
            style={{
              padding: "0 6px", background: "none", border: "none",
              cursor: "pointer", color: "#9CA3AF", display: "flex", alignItems: "center",
            }}
            aria-label="Clear species"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        {/* Chevron */}
        <button
          type="button"
          tabIndex={-1}
          onClick={() => { setOpen((o) => !o); inputRef.current?.focus(); }}
          style={{
            padding: "0 10px", background: "none", border: "none",
            cursor: "pointer", color: "#6B7280", display: "flex", alignItems: "center",
          }}
          aria-label="Toggle species list"
        >
          <ChevronDown
            className="w-4 h-4"
            style={{
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 150ms",
            }}
          />
        </button>
      </div>

      {/* Dropdown */}
      {open && (
        <div
          id={listId}
          role="listbox"
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0, right: 0,
            background: "#FFFFFF",
            borderRadius: "10px",
            border: "1px solid #E5E7EB",
            boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
            zIndex: 50,
            maxHeight: "280px",
            overflowY: "auto",
          }}
        >
          {filtered.length === 0 ? (
            <div style={{ padding: "12px 14px", fontSize: "13px", color: "#6B7280" }}>
              No match — value will be saved as entered.
            </div>
          ) : (
            filtered.map((opt, i) => (
              <button
                key={opt.value}
                type="button"
                role="option"
                data-option
                aria-selected={value === opt.value}
                onClick={() => handleSelect(opt.value, opt.label)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    const next = containerRef.current?.querySelectorAll<HTMLButtonElement>("[data-option]")[i + 1];
                    next?.focus();
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    if (i === 0) { inputRef.current?.focus(); return; }
                    const prev = containerRef.current?.querySelectorAll<HTMLButtonElement>("[data-option]")[i - 1];
                    prev?.focus();
                  }
                  if (e.key === "Enter") handleSelect(opt.value, opt.label);
                  if (e.key === "Escape") { setOpen(false); inputRef.current?.focus(); }
                }}
                style={{
                  display: "flex", flexDirection: "column", alignItems: "flex-start",
                  width: "100%", textAlign: "left",
                  padding: "10px 14px",
                  background: value === opt.value ? "#ECFDF5" : "transparent",
                  border: "none",
                  borderBottom: i < filtered.length - 1 ? "1px solid #F3F4F6" : "none",
                  cursor: "pointer",
                  outline: "none",
                }}
                onMouseEnter={(e) => { if (value !== opt.value) (e.currentTarget as HTMLElement).style.background = "#F9FAFB"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = value === opt.value ? "#ECFDF5" : "transparent"; }}
                onFocus={(e) => { (e.currentTarget as HTMLElement).style.background = "#F0FDF4"; }}
                onBlur={(e) => { (e.currentTarget as HTMLElement).style.background = value === opt.value ? "#ECFDF5" : "transparent"; }}
              >
                {/* Local name — prominent */}
                <span style={{ fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                  {opt.label}
                </span>
                {/* Scientific name — secondary */}
                <span style={{ fontSize: "12px", fontStyle: "italic", color: "#6B7280", marginTop: "1px" }}>
                  {opt.sub} · {opt.common}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
