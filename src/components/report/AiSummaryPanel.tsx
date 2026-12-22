"use client";

import React, { useState } from "react";
import { AlertTriangle, Bot, Info, Loader2, RefreshCw, Sparkles } from "lucide-react";
import type { AssessmentPipelineResponse, RawInspectionInput } from "@/lib/mangrovecare/types";
import {
  buildReportSummaryPrompt,
  generateGroqSummary,
  isGroqConfigured,
  parseAiSummary,
} from "@/lib/ai/groqSummary";
import {
  reportCardHeaderStyle as cardHeader,
  reportCardStyle as card,
  reportSectionLabelStyle as sectionLabel,
} from "./reportStyles";

interface AiSummaryPanelProps {
  assessment: AssessmentPipelineResponse;
  formData: RawInspectionInput;
}

export function AiSummaryPanel({ assessment, formData }: AiSummaryPanelProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");

  async function generate() {
    setStatus("loading");
    setError("");
    try {
      const prompt = buildReportSummaryPrompt(assessment, formData);
      const { text } = await generateGroqSummary(prompt);
      setSummary(text);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }

  if (status === "idle") {
    return (
      <div
        style={{
          ...card,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "280px",
          gap: "16px",
          textAlign: "center",
          padding: "40px 24px",
        }}
      >
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "16px",
            background: "linear-gradient(135deg,#ECFDF5 0%,#D1FAE5 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles style={{ width: "28px", height: "28px", color: "#10B981" }} />
        </div>
        <div>
          <p style={{ fontSize: "16px", fontWeight: 600, color: "#111827", margin: "0 0 6px 0" }}>
            AI Narrative Summary
          </p>
          <p style={{ fontSize: "13px", color: "#6B7280", margin: 0, maxWidth: "340px", lineHeight: 1.6 }}>
            Generates a natural-language field report summary from your inspection data.
          </p>
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={!isGroqConfigured}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 28px",
            borderRadius: "10px",
            background: isGroqConfigured ? "#10B981" : "#E5E7EB",
            color: isGroqConfigured ? "#FFFFFF" : "#9CA3AF",
            border: "none",
            fontSize: "14px",
            fontWeight: 600,
            cursor: isGroqConfigured ? "pointer" : "not-allowed",
            fontFamily: "inherit",
          }}
        >
          <Sparkles style={{ width: "16px", height: "16px" }} />
          Generate AI Summary
        </button>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div
        style={{
          ...card,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "280px",
          gap: "12px",
          textAlign: "center",
          padding: "40px 24px",
        }}
      >
        <Loader2 style={{ width: "32px", height: "32px", color: "#10B981", animation: "spin 1s linear infinite" }} />
        <p style={{ fontSize: "14px", fontWeight: 500, color: "#374151", margin: 0 }}>Generating summary…</p>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div style={{ ...card, padding: "24px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            padding: "14px 16px",
            background: "#FEF2F2",
            border: "1px solid #FCA5A5",
            borderRadius: "10px",
            marginBottom: "16px",
          }}
        >
          <AlertTriangle style={{ width: "16px", height: "16px", color: "#EF4444", flexShrink: 0, marginTop: "1px" }} />
          <p style={{ fontSize: "13px", color: "#991B1B", margin: 0, whiteSpace: "pre-line" }}>{error}</p>
        </div>
        <button
          type="button"
          onClick={generate}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 20px",
            borderRadius: "10px",
            background: "#F3F4F6",
            border: "1px solid #E5E7EB",
            fontSize: "13px",
            fontWeight: 500,
            color: "#374151",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <RefreshCw style={{ width: "14px", height: "14px" }} /> Retry
        </button>
      </div>
    );
  }

  const { sections, disclaimer } = parseAiSummary(summary);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={card}>
        <div style={{ ...cardHeader, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Sparkles style={{ width: "14px", height: "14px", color: "#10B981" }} />
            <p style={sectionLabel}>AI Narrative Summary</p>
          </div>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              padding: "4px 10px",
              borderRadius: "6px",
              background: "#F9FAFB",
              border: "1px solid #E5E7EB",
              fontSize: "12px",
              color: "#6B7280",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            <RefreshCw style={{ width: "11px", height: "11px" }} /> Regenerate
          </button>
        </div>

        <div style={{ padding: "8px 24px 24px 24px" }}>
          {sections.map((s, i) => (
            <div
              key={i}
              style={{
                padding: "18px 0",
                borderBottom: i < sections.length - 1 ? "1px solid #F3F4F6" : "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: "#ECFDF5",
                    color: "#059669",
                    fontSize: "11px",
                    fontWeight: 700,
                    border: "1px solid #6EE7B7",
                  }}
                >
                  {s.number}
                </span>
                <p style={{ fontSize: "14px", fontWeight: 700, color: "#111827", margin: 0 }}>{s.title}</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingLeft: "32px" }}>
                {s.body
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((p, pi) => (
                    <p key={pi} style={{ fontSize: "14px", color: "#374151", lineHeight: 1.75, margin: 0 }}>
                      {p}
                    </p>
                  ))}
              </div>
            </div>
          ))}

          {disclaimer && (
            <div
              style={{
                marginTop: "16px",
                display: "flex",
                gap: "10px",
                padding: "12px 14px",
                background: "#F9FAFB",
                border: "1px solid #E5E7EB",
                borderRadius: "10px",
              }}
            >
              <Info style={{ width: "14px", height: "14px", color: "#9CA3AF", flexShrink: 0, marginTop: "1px" }} />
              <p style={{ fontSize: "12px", color: "#6B7280", margin: 0, fontStyle: "italic", lineHeight: 1.5 }}>
                {disclaimer}
              </p>
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 14px",
          background: "#F9FAFB",
          borderRadius: "10px",
          border: "1px solid #E5E7EB",
        }}
      >
        <Bot style={{ width: "14px", height: "14px", color: "#9CA3AF", flexShrink: 0 }} />
        <p style={{ fontSize: "12px", color: "#6B7280", margin: 0 }}>
          Generated {new Date().toLocaleString()} &middot; Not a substitute for expert field verification.
        </p>
      </div>
    </div>
  );
}
