import type React from "react";

export function getInputStyles(hasError: boolean = false): React.CSSProperties {
  return {
    display: "block",
    width: "100%",
    height: "44px",
    padding: "0 14px",
    borderRadius: "10px",
    border: `1px solid ${hasError ? "#EF4444" : "#D1D5DB"}`,
    backgroundColor: "#FFFFFF",
    background: "#FFFFFF",
    color: "#111827",
    fontFamily: "inherit",
    fontSize: "14px",
    lineHeight: "1.5",
    appearance: "none" as const,
    WebkitAppearance: "none" as const,
    outline: "none",
    boxSizing: "border-box" as const,
    transition:
      "border-color 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1)",
  };
}

export function handleInputFocus(
  e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
): void {
  const t = e.target as HTMLElement;
  t.style.borderColor = "#10B981";
  t.style.boxShadow = "0 0 0 3px rgba(16, 185, 129, 0.15)";
}

export function handleInputBlur(
  e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  hasError: boolean
): void {
  const t = e.target as HTMLElement;
  if (!hasError) {
    t.style.borderColor = "#D1D5DB";
    t.style.boxShadow = "none";
  }
}
