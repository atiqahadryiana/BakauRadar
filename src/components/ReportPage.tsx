﻿'use client'

import React, { useState } from 'react'
import {
  AlertTriangle,
  Bot,
  ClipboardList,
  FileText,
  Info,
  Loader2,
  Printer,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import type { AssessmentPipelineResponse, RawInspectionInput } from '@/lib/mangrovecare/types'

interface ReportPageProps {
  assessment: AssessmentPipelineResponse | null
  formData: RawInspectionInput | null
}

// --- Design tokens ---
const card: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.08)',
  overflow: 'hidden',
}
const cardHeader: React.CSSProperties = { padding: '16px 24px', borderBottom: '1px solid #F3F4F6' }
const cardBody: React.CSSProperties   = { padding: '20px 24px' }
const sectionLabel: React.CSSProperties = {
  fontSize: '11px', fontWeight: 600, textTransform: 'uppercase' as const,
  letterSpacing: '0.05em', color: '#374151', margin: 0,
}
const fieldLabel: React.CSSProperties = { fontSize: '12px', color: '#9CA3AF', marginBottom: '3px', fontWeight: 400 }
const fieldValue: React.CSSProperties = { fontSize: '14px', fontWeight: 500, color: '#111827' }

// --- Colour helpers ---
function riskChip(r?: string): React.CSSProperties {
  const m: Record<string, { bg: string; text: string; border: string }> = {
    LOW:    { bg: '#ECFDF5', text: '#065F46', border: '#6EE7B7' },
    MEDIUM: { bg: '#FFFBEB', text: '#92400E', border: '#FCD34D' },
    HIGH:   { bg: '#FEF2F2', text: '#991B1B', border: '#FCA5A5' },
  }
  const s = m[r?.toUpperCase() ?? ''] ?? { bg: '#F9FAFB', text: '#374151', border: '#E5E7EB' }
  return { display: 'inline-block', padding: '4px 12px', borderRadius: '999px', background: s.bg, color: s.text, border: `1px solid ${s.border}`, fontSize: '13px', fontWeight: 700 }
}
function condChip(c?: string): React.CSSProperties {
  const m: Record<string, { bg: string; text: string; border: string }> = {
    HEALTHY:  { bg: '#ECFDF5', text: '#065F46', border: '#6EE7B7' },
    FAIR:     { bg: '#FFFBEB', text: '#92400E', border: '#FCD34D' },
    POOR:     { bg: '#FFF7ED', text: '#9A3412', border: '#FCA5A5' },
    CRITICAL: { bg: '#FEF2F2', text: '#991B1B', border: '#FCA5A5' },
  }
  const s = m[c?.toUpperCase() ?? ''] ?? { bg: '#F9FAFB', text: '#374151', border: '#E5E7EB' }
  return { display: 'inline-block', padding: '4px 12px', borderRadius: '999px', background: s.bg, color: s.text, border: `1px solid ${s.border}`, fontSize: '12px', fontWeight: 600 }
}

function FieldPair({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p style={fieldLabel}>{label}</p>
      <p style={fieldValue}>{value || <span style={{ color: '#D1D5DB' }}>—</span>}</p>
    </div>
  )
}
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={card}>
      <div style={cardHeader}><p style={sectionLabel}>{title}</p></div>
      <div style={cardBody}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>{children}</div>
      </div>
    </div>
  )
}
function EmptyState() {
  return (
    <div style={{ ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '320px', gap: '12px', textAlign: 'center' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ClipboardList style={{ width: '24px', height: '24px', color: '#9CA3AF' }} />
      </div>
      <p style={{ fontSize: '15px', fontWeight: 600, color: '#374151' }}>No report yet</p>
      <p style={{ fontSize: '13px', color: '#9CA3AF', maxWidth: '260px', lineHeight: 1.5 }}>
        Generate an assessment from the Inspection tab to view the full report here.
      </p>
    </div>
  )
}

// =============================================================================
// AI PROVIDER FALLBACK CHAIN
// Priority: Groq → OpenRouter → Gemini
// If a provider fails (network error, quota, bad key), the next one is tried
// automatically. The UI shows which provider ultimately responded.
// =============================================================================

interface Provider {
  name: string
  key: string
  call: (prompt: string, key: string) => Promise<string>
}

const PROVIDERS: Provider[] = [
  {
    name: "Kiro — Claude Sonnet 4.5",
    key: process.env.NEXT_PUBLIC_SUMMARY_ENDPOINT ?? "",
    call: async (prompt, endpoint) => {
      if (!endpoint) throw new Error("Kiro Lambda endpoint not configured")
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error ?? `Kiro Lambda ${res.status}`)
      const t = j.text ?? ""
      if (!t) throw new Error("Kiro returned empty response")
      return t
    },
  },
  {
    name: "Groq — Llama 3.3 70B",
    key: process.env.NEXT_PUBLIC_GROQ_API_KEY ?? "",
    call: async (prompt, key) => {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1024,
          temperature: 0.4,
        }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error?.message ?? `Groq ${res.status}`)
      const t = j.choices?.[0]?.message?.content ?? ""
      if (!t) throw new Error("Groq empty response")
      return t
    },
  },
  {
    name: "OpenRouter — Llama 3.1 8B",
    key: process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ?? "",
    call: async (prompt, key) => {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "HTTP-Referer": "https://d19tt9nvaoleg4.cloudfront.net",
          "X-Title": "BakauRadar",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.1-8b-instruct:free",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1024,
          temperature: 0.4,
        }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error?.message ?? `OpenRouter ${res.status}`)
      const t = j.choices?.[0]?.message?.content ?? ""
      if (!t) throw new Error("OpenRouter empty response")
      return t
    },
  },
]

// Only providers with a configured key
const availableProviders = PROVIDERS.filter((p) => p.key.length > 0)
const anyProviderAvailable = availableProviders.length > 0

async function fetchWithFallback(prompt: string): Promise<{ text: string; provider: string }> {
  if (!anyProviderAvailable) {
    throw new Error(
      "No AI provider configured. Add at least one API key to .env.local:\n" +
      "  NEXT_PUBLIC_GROQ_API_KEY\n" +
      "  NEXT_PUBLIC_OPENROUTER_API_KEY\n" +
      "  NEXT_PUBLIC_GEMINI_API_KEY"
    )
  }

  const attempts: string[] = []

  for (const provider of availableProviders) {
    try {
      const text = await provider.call(prompt, provider.key)
      return { text, provider: provider.name }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      attempts.push(`${provider.name}: ${msg}`)
      // try next provider
    }
  }

  throw new Error(`All ${availableProviders.length} provider(s) failed:\n${attempts.join("\n")}`)
}

// --- Prompt builder ---
function buildPrompt(a: AssessmentPipelineResponse, f: RawInspectionInput): string {
  return `You are BakauRadar, an AI mangrove ecosystem assessment assistant for field officers.

Produce a concise, professional field-report summary from the following inspection data. Write in plain English with no markdown symbols, no asterisks, no bullet dashes. Structure your response with these five numbered sections: 1. Executive Summary, 2. Ecological Observations, 3. Risk Analysis, 4. Priority Actions, 5. Follow-Up Schedule.

INSPECTION DATA:
Tree ID: ${f.tree_id ?? "—"}
Species: ${f.species ?? "—"}
Site: ${f.site_name ?? "—"} | Plot: ${f.plot_code ?? "—"}
Inspection Date: ${f.inspection_date ?? "—"} | Inspector: ${f.inspector_name ?? "—"}
Height: ${f.height_m ?? "—"} m | DBH: ${f.trunk_diameter_cm ?? "—"} cm
Coordinates: ${f.coordinates ?? "—"}

Condition Assessments:
  Overall Tree Condition: ${f.tree_condition ?? "—"}
  Root Condition: ${f.root_condition ?? "—"}
  Leaf / Canopy Condition: ${f.leaf_condition ?? "—"}
  Soil Condition: ${f.soil_condition ?? "—"}
  Water Condition: ${f.water_condition ?? "—"}

Environmental Observations:
  Signs of Erosion: ${f.signs_of_erosion ?? "—"}
  Physical Damage: ${f.physical_damage ?? "—"}
  Additional Observations: ${f.observations ?? "—"}

AI Pipeline Results:
  Assigned Condition: ${a.assessment.assigned_condition ?? "—"}
  Preliminary Risk: ${a.assessment.preliminary_risk ?? "—"}
  Follow-Up Interval: ${a.rules.reinspection_interval ?? "—"}
  Recommended Actions (${a.rules.recommended_actions?.length ?? 0}):
${a.rules.recommended_actions?.map((r, i) => `    ${i + 1}. [${r.category}] ${r.action}`).join("\n") ?? "    None"}

Write a 350-500 word narrative that a forestry officer can read in under 2 minutes. End with a one-sentence disclaimer: "This summary is AI-generated and must be verified by a qualified field officer before management decisions are made."`
}

// =============================================================================
// AI SUMMARY PANEL
// =============================================================================
function AiSummaryPanel({
  assessment,
  formData,
}: {
  assessment: AssessmentPipelineResponse
  formData: RawInspectionInput
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle")
  const [summary, setSummary] = useState("")
  const [usedProvider, setUsedProvider] = useState("")
  const [error, setError] = useState("")

  async function generate() {
    setStatus("loading")
    setError("")
    try {
      const prompt = buildPrompt(assessment, formData)
      const { text, provider } = await fetchWithFallback(prompt)
      setSummary(text)
      setUsedProvider(provider)
      setStatus("done")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
      setStatus("error")
    }
  }

  // Idle
  if (status === "idle") return (
    <div style={{ ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '280px', gap: '16px', textAlign: 'center', padding: '40px 24px' }}>
      <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'linear-gradient(135deg,#ECFDF5 0%,#D1FAE5 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Sparkles style={{ width: '28px', height: '28px', color: '#10B981' }} />
      </div>
      <div>
        <p style={{ fontSize: '16px', fontWeight: 600, color: '#111827', margin: '0 0 6px 0' }}>AI Narrative Summary</p>
        <p style={{ fontSize: '13px', color: '#6B7280', margin: 0, maxWidth: '340px', lineHeight: 1.6 }}>
          Generates a natural-language field report using your best available AI provider
          (Groq → OpenRouter → Gemini, with automatic fallback).
        </p>
      </div>
      {/* Provider badges */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {availableProviders.map((p) => (
          <span key={p.name} style={{ padding: '3px 10px', borderRadius: '999px', background: '#ECFDF5', border: '1px solid #6EE7B7', fontSize: '11px', fontWeight: 600, color: '#065F46' }}>
            {p.name.split(' — ')[0]}
          </span>
        ))}
        {availableProviders.length === 0 && (
          <span style={{ padding: '3px 10px', borderRadius: '999px', background: '#FEF2F2', border: '1px solid #FCA5A5', fontSize: '11px', color: '#991B1B' }}>
            No provider configured
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={generate}
        disabled={!anyProviderAvailable}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '12px 28px', borderRadius: '10px',
          background: anyProviderAvailable ? '#10B981' : '#E5E7EB',
          color: anyProviderAvailable ? '#FFFFFF' : '#9CA3AF',
          border: 'none', fontSize: '14px', fontWeight: 600,
          cursor: anyProviderAvailable ? 'pointer' : 'not-allowed',
          fontFamily: 'inherit',
        }}
      >
        <Sparkles style={{ width: '16px', height: '16px' }} />
        Generate AI Summary
      </button>
    </div>
  )

  // Loading
  if (status === "loading") return (
    <div style={{ ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '280px', gap: '12px', textAlign: 'center', padding: '40px 24px' }}>
      <Loader2 style={{ width: '32px', height: '32px', color: '#10B981', animation: 'spin 1s linear infinite' }} />
      <p style={{ fontSize: '14px', fontWeight: 500, color: '#374151', margin: 0 }}>Generating summary…</p>
      <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0 }}>Trying providers in order: {availableProviders.map(p => p.name.split(' — ')[0]).join(' → ')}</p>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  // Error
  if (status === "error") return (
    <div style={{ ...card, padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '10px', marginBottom: '16px' }}>
        <AlertTriangle style={{ width: '16px', height: '16px', color: '#EF4444', flexShrink: 0, marginTop: '1px' }} />
        <p style={{ fontSize: '13px', color: '#991B1B', margin: 0, whiteSpace: 'pre-line' }}>{error}</p>
      </div>
      <button type="button" onClick={generate}
        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '10px', background: '#F3F4F6', border: '1px solid #E5E7EB', fontSize: '13px', fontWeight: 500, color: '#374151', cursor: 'pointer', fontFamily: 'inherit' }}>
        <RefreshCw style={{ width: '14px', height: '14px' }} /> Retry
      </button>
    </div>
  )

  // Done
  const paragraphs = summary.split(/\n{2,}/).filter(Boolean)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={card}>
        <div style={{ ...cardHeader, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles style={{ width: '14px', height: '14px', color: '#10B981' }} />
            <p style={sectionLabel}>AI Narrative Summary</p>
          </div>
          <button type="button" onClick={() => setStatus("idle")}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '6px', background: '#F9FAFB', border: '1px solid #E5E7EB', fontSize: '12px', color: '#6B7280', cursor: 'pointer', fontFamily: 'inherit' }}>
            <RefreshCw style={{ width: '11px', height: '11px' }} /> Regenerate
          </button>
        </div>
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {paragraphs.map((p, i) => (
            <p key={i} style={{ fontSize: '14px', color: '#374151', lineHeight: 1.75, margin: 0 }}>{p}</p>
          ))}
        </div>
      </div>
      {/* Meta strip */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#F9FAFB', borderRadius: '10px', border: '1px solid #E5E7EB' }}>
        <Bot style={{ width: '14px', height: '14px', color: '#9CA3AF', flexShrink: 0 }} />
        <p style={{ fontSize: '12px', color: '#6B7280', margin: 0 }}>
          Generated by <strong style={{ color: '#374151' }}>{usedProvider}</strong> &middot; {new Date().toLocaleString()} &middot; Not a substitute for expert field verification.
        </p>
      </div>
    </div>
  )
}

// =============================================================================
// MAIN REPORT PAGE
// =============================================================================
export function ReportPage({ assessment, formData }: ReportPageProps) {
  const [view, setView] = useState<"full" | "ai">("full")

  if (!assessment || !formData) return <EmptyState />

  const risk      = assessment.assessment.preliminary_risk
  const condition = formData.tree_condition

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* View toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
          {([
            { id: "full", label: "Full Report", Icon: FileText },
            { id: "ai",   label: "AI Summary",  Icon: Sparkles },
          ] as const).map(({ id, label, Icon }) => (
            <button key={id} type="button" onClick={() => setView(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 18px', borderRadius: '10px',
                background: view === id ? '#10B981' : '#FFFFFF',
                color:      view === id ? '#FFFFFF' : '#6B7280',
                border:     view === id ? 'none'    : '1px solid #E5E7EB',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: view === id ? '0 2px 8px rgba(16,185,129,0.25)' : 'none',
                transition: 'all 150ms',
              }}>
              <Icon style={{ width: '14px', height: '14px' }} />
              {label}
            </button>
          ))}
        </div>

        {/* Save as PDF — only shown on Full Report */}
        {view === "full" && (
          <button
            type="button"
            data-print-keep="true"
            onClick={() => window.print()}
            className="no-print"
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '9px 16px', borderRadius: '10px',
              background: '#FFFFFF', color: '#374151',
              border: '1px solid #E5E7EB',
              fontSize: '13px', fontWeight: 500,
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all 150ms',
            }}
          >
            <Printer style={{ width: '14px', height: '14px' }} />
            Save as PDF
          </button>
        )}
      </div>

      {/* Full Report */}
      {view === "full" && (
        <div id="report-printable">
          {/* Compliance banner */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 18px', background: '#ECFDF5', border: '1px solid #6EE7B7', borderLeft: '4px solid #10B981', borderRadius: '12px' }}>
            <AlertTriangle style={{ width: '16px', height: '16px', color: '#059669', flexShrink: 0, marginTop: '1px' }} />
            <div>
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#065F46', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 2px 0' }}>
                Preliminary AI-Generated Assessment
              </p>
              <p style={{ fontSize: '12px', color: '#047857', margin: 0 }}>
                Field verification by a qualified environmental officer required.
              </p>
            </div>
          </div>

          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>Mangrove Assessment Report</h1>
            <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>Generated: {new Date().toLocaleString()}</p>
          </div>

          <SectionCard title="Tree Information">
            <FieldPair label="Tree ID"        value={formData.tree_id} />
            <FieldPair label="Species"         value={formData.species} />
            <FieldPair label="Inspection Date" value={formData.inspection_date} />
            <FieldPair label="Inspector"       value={formData.inspector_name} />
            <FieldPair label="Site Name"       value={formData.site_name} />
            <FieldPair label="Plot Code"       value={formData.plot_code} />
          </SectionCard>

          <SectionCard title="Physical Measurements">
            <FieldPair label="Height"            value={formData.height_m ? `${formData.height_m} m` : null} />
            <FieldPair label="Trunk Diameter (DBH)" value={formData.trunk_diameter_cm ? `${formData.trunk_diameter_cm} cm` : null} />
          </SectionCard>

          <div style={card}>
            <div style={cardHeader}><p style={sectionLabel}>Condition Assessment</p></div>
            <div style={cardBody}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <p style={fieldLabel}>Tree Condition</p>
                  {condition ? <span style={condChip(condition)}>{condition}</span> : <p style={{ ...fieldValue, color: '#D1D5DB' }}>—</p>}
                </div>
                <FieldPair label="Root Condition" value={formData.root_condition} />
                <FieldPair label="Leaf Condition"  value={formData.leaf_condition} />
                <FieldPair label="Soil Condition"  value={formData.soil_condition} />
              </div>
            </div>
          </div>

          <SectionCard title="Environmental Observations">
            <FieldPair label="Erosion Signs"    value={String(formData.signs_of_erosion ?? '') || null} />
            <FieldPair label="Water Condition"  value={String(formData.water_condition ?? '') || null} />
            <div style={{ gridColumn: '1 / -1' }}>
              <FieldPair label="Physical Damage" value={String(formData.physical_damage ?? '') || null} />
            </div>
          </SectionCard>

          <div style={card}>
            <div style={cardHeader}><p style={sectionLabel}>Risk Assessment Summary</p></div>
            <div style={cardBody}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                <div>
                  <p style={fieldLabel}>Preliminary Risk</p>
                  <span style={riskChip(risk)}>{risk ?? 'N/A'}</span>
                </div>
                {assessment.rules.reinspection_interval && (
                  <div>
                    <p style={fieldLabel}>Follow-up Required</p>
                    <p style={fieldValue}>{assessment.rules.reinspection_interval}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', padding: '14px 16px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '10px' }}>
            <Info style={{ width: '15px', height: '15px', color: '#9CA3AF', flexShrink: 0, marginTop: '1px' }} />
            <p style={{ fontSize: '12px', color: '#6B7280', margin: 0, lineHeight: 1.6 }}>
              <strong style={{ color: '#374151' }}>Disclaimer:</strong>{' '}
              This is a preliminary assessment generated by AI analysis. Field verification by a qualified environmental officer is required before making any management decisions.
            </p>
          </div>
        </div>
      )}

      {/* AI Summary */}
      {view === "ai" && (
        <AiSummaryPanel assessment={assessment} formData={formData} />
      )}
    </div>
  )
}

export default ReportPage
