import type { RiskLevel, TreeCondition } from "@/lib/mangrovecare/types";

export function semanticConditionBadge(condition: TreeCondition): string {
  switch (condition) {
    case "HEALTHY":
      return "bg-[#BBF7D0] text-[#052E16] border-[#4ADE80]";
    case "FAIR":
      return "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]";
    case "POOR":
    case "CRITICAL":
      return "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]";
  }
}

export function semanticRiskBadge(risk: RiskLevel): string {
  switch (risk) {
    case "LOW":
      return "bg-[#BBF7D0] text-[#052E16] border-[#4ADE80]";
    case "MEDIUM":
      return "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]";
    case "HIGH":
      return "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]";
  }
}

export function extractShortFollowUp(intervalText: string): string {
  const match = intervalText.match(/^(\d+\s*to\s*\d+\s*(?:days|months))/i);
  if (match) {
    return match[1].replace(/\s+to\s+/i, "–").replace(/days/i, "Days").replace(/months/i, "Months");
  }
  return intervalText.split("(")[0].trim();
}
