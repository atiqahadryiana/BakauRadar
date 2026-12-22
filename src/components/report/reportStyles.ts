import type React from "react";

export const reportCardStyle: React.CSSProperties = {
  background: "#FFFFFF",
  borderRadius: "16px",
  border: "1px solid rgba(0,0,0,0.06)",
  boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.08)",
  overflow: "hidden",
};

export const previewCardStyle: React.CSSProperties = {
  background: "#FFFFFF",
  borderRadius: "16px",
  border: "1px solid rgba(0,0,0,0.06)",
  boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.08)",
  padding: "24px",
};

export const reportCardHeaderStyle: React.CSSProperties = {
  padding: "16px 24px",
  borderBottom: "1px solid #F3F4F6",
};

export const reportSectionLabelStyle: React.CSSProperties = {
  fontSize: "11px",
  fontWeight: 600,
  textTransform: "uppercase" as const,
  letterSpacing: "0.05em",
  color: "#374151",
  margin: 0,
};

export const previewSectionLabelStyle: React.CSSProperties = {
  fontSize: "11px",
  fontWeight: 600,
  textTransform: "uppercase" as const,
  letterSpacing: "0.05em",
  color: "#6B7280",
  marginBottom: "16px",
  display: "flex",
  alignItems: "center",
  gap: "6px",
};

const CONDITION_PALETTE: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  HEALTHY: { bg: "#ECFDF5", text: "#065F46", border: "#6EE7B7", dot: "#10B981" },
  FAIR: { bg: "#FFFBEB", text: "#92400E", border: "#FCD34D", dot: "#F59E0B" },
  POOR: { bg: "#FFF7ED", text: "#9A3412", border: "#FCA5A5", dot: "#EF4444" },
  CRITICAL: { bg: "#FEF2F2", text: "#991B1B", border: "#FCA5A5", dot: "#DC2626" },
};

const RISK_PALETTE: Record<string, { bg: string; text: string; border: string }> = {
  LOW: { bg: "#ECFDF5", text: "#065F46", border: "#6EE7B7" },
  MEDIUM: { bg: "#FFFBEB", text: "#92400E", border: "#FCD34D" },
  HIGH: { bg: "#FEF2F2", text: "#991B1B", border: "#FCA5A5" },
};

const NEUTRAL_CONDITION = { bg: "#F9FAFB", text: "#374151", border: "#E5E7EB", dot: "#9CA3AF" };
const NEUTRAL_RISK = { bg: "#F9FAFB", text: "#374151", border: "#E5E7EB" };

export function conditionStyles(c?: string) {
  return CONDITION_PALETTE[c?.toUpperCase() ?? ""] ?? NEUTRAL_CONDITION;
}

export function riskStyles(r?: string) {
  return RISK_PALETTE[r?.toUpperCase() ?? ""] ?? NEUTRAL_RISK;
}

export function riskChipStyle(r?: string): React.CSSProperties {
  const s = riskStyles(r);
  return {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "999px",
    background: s.bg,
    color: s.text,
    border: `1px solid ${s.border}`,
    fontSize: "13px",
    fontWeight: 700,
  };
}

export function condChipStyle(c?: string): React.CSSProperties {
  const s = conditionStyles(c);
  return {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "999px",
    background: s.bg,
    color: s.text,
    border: `1px solid ${s.border}`,
    fontSize: "12px",
    fontWeight: 600,
  };
}
