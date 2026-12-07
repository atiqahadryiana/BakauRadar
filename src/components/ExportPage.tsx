'use client'

import React, { useState } from 'react'
import { Check, ClipboardList, Copy, Download, FileJson, Printer } from 'lucide-react'
import type { AssessmentPipelineResponse, RawInspectionInput } from '@/lib/mangrovecare/types'

interface ExportPageProps {
  assessment: AssessmentPipelineResponse | null
  formData: RawInspectionInput | null
}

// ─── Design tokens ────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.08)',
  overflow: 'hidden',
}

const cardHeader: React.CSSProperties = {
  padding: '16px 24px',
  borderBottom: '1px solid #F3F4F6',
}

const sectionLabel: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 600,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  color: '#374151',
  margin: 0,
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  primary = false,
}: {
  icon: React.ComponentType<{ style?: React.CSSProperties }>
  label: string
  onClick: () => void
  primary?: boolean
}) {
  const [hover, setHover] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        width: '100%', padding: '12px 16px',
        borderRadius: '10px',
        border: primary ? 'none' : '1px solid #E5E7EB',
        background: primary
          ? (hover ? '#059669' : '#10B981')
          : (hover ? '#F9FAFB' : '#FFFFFF'),
        color: primary ? '#FFFFFF' : '#374151',
        fontSize: '14px', fontWeight: 500,
        cursor: 'pointer',
        transition: 'all 150ms',
        fontFamily: 'inherit',
        textAlign: 'left' as const,
      }}
    >
      <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
      {label}
    </button>
  )
}

function EmptyState() {
  return (
    <div style={{ ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '320px', gap: '12px', textAlign: 'center' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ClipboardList style={{ width: '24px', height: '24px', color: '#9CA3AF' }} />
      </div>
      <p style={{ fontSize: '15px', fontWeight: 600, color: '#374151' }}>Nothing to export yet</p>
      <p style={{ fontSize: '13px', color: '#9CA3AF', maxWidth: '260px', lineHeight: 1.5 }}>
        Generate an assessment from the Inspection tab first.
      </p>
    </div>
  )
}

export function ExportPage({ assessment, formData }: ExportPageProps) {
  const [copied, setCopied] = useState(false)

  if (!assessment || !formData) return <EmptyState />

  const a = assessment
  const f = formData
  const dateStr = new Date().toISOString().split('T')[0]
  const fileBase = `BakauRadar_${f.tree_id || 'assessment'}_${dateStr}`

  // ── Helpers ────────────────────────────────────────────────────────────────
  function generateMarkdown() {
    return `# Mangrove Assessment Report\n\nGenerated: ${new Date().toLocaleString()}\n\n## Tree Information\n\n| Field | Value |\n|-------|-------|\n| Tree ID | ${f.tree_id || '—'} |\n| Species | ${f.species || '—'} |\n| Inspection Date | ${f.inspection_date || '—'} |\n| Inspector | ${f.inspector_name || '—'} |\n| Site | ${f.site_name || '—'} |\n| Plot Code | ${f.plot_code || '—'} |\n\n## Condition\n\n| Field | Value |\n|-------|-------|\n| Tree | ${f.tree_condition || '—'} |\n| Root | ${f.root_condition || '—'} |\n| Leaf | ${f.leaf_condition || '—'} |\n| Soil | ${f.soil_condition || '—'} |\n\n## Assessment\n\n**Classification:** ${a.assessment.assigned_condition || 'N/A'}\n**Risk Level:** ${a.assessment.preliminary_risk || 'N/A'}\n\n## Recommended Actions\n\n${a.rules.recommended_actions?.map((r, i) => `${i + 1}. **${r.category}** — ${r.action}`).join('\n') || 'None'}\n\n## Follow-up\n\n${a.rules.reinspection_interval || '—'}\n\n---\n*Preliminary AI-generated assessment. Field verification required.*\n`
  }

  function download(content: string, filename: string, type: string) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([content], { type }))
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function handleDownloadMd() {
    download(generateMarkdown(), `${fileBase}.md`, 'text/markdown')
  }

  function handleDownloadJson() {
    download(
      JSON.stringify({ formData: f, assessment: a, generated: new Date().toISOString() }, null, 2),
      `${fileBase}.json`,
      'application/json'
    )
  }

  function handleCopy() {
    navigator.clipboard.writeText(generateMarkdown())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const condColor: Record<string, string> = {
    HEALTHY: '#10B981', FAIR: '#F59E0B', POOR: '#EF4444', CRITICAL: '#DC2626',
  }
  const riskColor: Record<string, string> = {
    LOW: '#10B981', MEDIUM: '#F59E0B', HIGH: '#EF4444',
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Title */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>Export &amp; Share</h1>
        <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>Download or share your assessment</p>
      </div>

      {/* Quick summary strip */}
      <div style={{
        ...card,
        padding: '16px 20px',
        display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap',
        background: '#F0FDF9', border: '1px solid #D1FAE5',
      }}>
        <div style={{ display: 'flex', flex: 1, flexDirection: 'column', minWidth: '140px' }}>
          <span style={{ fontSize: '12px', color: '#6B7280', marginBottom: '2px' }}>Tree</span>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>
            {f.tree_id} &mdash; <em>{f.species || 'Unknown species'}</em>
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {f.tree_condition && (
            <span style={{
              padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600,
              background: '#ECFDF5', color: condColor[f.tree_condition] ?? '#374151',
              border: `1px solid ${condColor[f.tree_condition] ?? '#E5E7EB'}`,
            }}>
              {f.tree_condition}
            </span>
          )}
          {a.assessment.preliminary_risk && (
            <span style={{
              padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600,
              background: '#FFF7ED', color: riskColor[a.assessment.preliminary_risk] ?? '#374151',
              border: `1px solid ${riskColor[a.assessment.preliminary_risk] ?? '#E5E7EB'}`,
            }}>
              {a.assessment.preliminary_risk} RISK
            </span>
          )}
        </div>
      </div>

      {/* Export buttons */}
      <div style={card}>
        <div style={cardHeader}>
          <p style={sectionLabel}>Export Options</p>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <ActionButton icon={Download} label="Download Markdown (.md)" onClick={handleDownloadMd} primary />
          <ActionButton icon={FileJson} label="Download JSON Data (.json)" onClick={handleDownloadJson} />
          <ActionButton icon={Printer} label="Print / Save as PDF" onClick={() => window.print()} />
          <ActionButton
            icon={copied ? Check : Copy}
            label={copied ? 'Copied to clipboard!' : 'Copy Markdown to Clipboard'}
            onClick={handleCopy}
          />
        </div>
      </div>

      {/* File info */}
      <div style={card}>
        <div style={cardHeader}>
          <p style={sectionLabel}>File Information</p>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div>
            <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '0 0 4px 0' }}>Filename</p>
            <p style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)', fontSize: '12px', color: '#374151', background: '#F9FAFB', border: '1px solid #E5E7EB', padding: '8px 12px', borderRadius: '8px', margin: 0 }}>
              {fileBase}.md
            </p>
          </div>
          <div>
            <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '0 0 4px 0' }}>Generated</p>
            <p style={{ fontSize: '13px', fontWeight: 500, color: '#374151', margin: 0 }}>
              {new Date().toLocaleString()}
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}

export default ExportPage
