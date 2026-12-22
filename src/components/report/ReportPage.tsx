'use client'

import React, { useState } from 'react'
import {
  AlertTriangle,
  ClipboardList,
  FileText,
  Info,
  Printer,
  Sparkles,
} from 'lucide-react'
import type { AssessmentPipelineResponse, RawInspectionInput } from '@/lib/mangrovecare/types'
import { AiSummaryPanel } from './AiSummaryPanel'
import {
  condChipStyle as condChip,
  reportCardStyle as card,
  reportSectionLabelStyle as sectionLabel,
  riskChipStyle as riskChip,
} from './reportStyles'

interface ReportPageProps {
  assessment: AssessmentPipelineResponse | null
  formData: RawInspectionInput | null
}

const fieldLabel: React.CSSProperties = {
  fontSize: 'clamp(11px, 1.5vw, 12px)',
  color: '#9CA3AF',
  marginBottom: '3px',
  fontWeight: 400,
}

const fieldValue: React.CSSProperties = {
  fontSize: 'clamp(13px, 2vw, 14px)',
  fontWeight: 500,
  color: '#111827',
}

function FieldPair({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p style={fieldLabel}>{label}</p>
      <p style={fieldValue}>{value || <span style={{ color: '#D1D5DB' }}>—</span>}</p>
    </div>
  )
}

function Section({
  title,
  accessory,
  last = false,
  children,
}: {
  title: string
  accessory?: React.ReactNode
  last?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      data-print-section
      className="print-compact-section"
      style={{
        padding: 'clamp(12px, 3vw, 14px) clamp(16px, 5vw, 24px)',
        borderBottom: last ? 'none' : '1px solid #F3F4F6',
      }}
    >
      <div
        className="print-compact-heading"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'clamp(10px, 2vw, 12px)',
        }}
      >
        <p style={sectionLabel}>{title}</p>
        {accessory}
      </div>
      <div
        className="print-compact-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'clamp(10px, 2vw, 12px)',
        }}
      >
        {children}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div
      style={{
        ...card,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '320px',
        gap: '12px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: '#F3F4F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ClipboardList style={{ width: '24px', height: '24px', color: '#9CA3AF' }} />
      </div>
      <p style={{ fontSize: '15px', fontWeight: 600, color: '#374151' }}>No report yet</p>
      <p style={{ fontSize: '13px', color: '#9CA3AF', maxWidth: '260px', lineHeight: 1.5 }}>
        Generate an assessment from the Inspection tab to view the full report here.
      </p>
    </div>
  )
}

export function ReportPage({ assessment, formData }: ReportPageProps) {
  const [view, setView] = useState<'full' | 'ai'>('full')

  if (!assessment || !formData) return <EmptyState />

  const risk = assessment.assessment.preliminary_risk
  const condition = formData.tree_condition

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* View toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
          {([
            { id: 'full', label: 'Full Report', Icon: FileText },
            { id: 'ai', label: 'AI Summary', Icon: Sparkles },
          ] as const).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: '9px 18px',
                borderRadius: '10px',
                background: view === id ? '#10B981' : '#FFFFFF',
                color: view === id ? '#FFFFFF' : '#6B7280',
                border: view === id ? 'none' : '1px solid #E5E7EB',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: view === id ? '0 2px 8px rgba(16,185,129,0.25)' : 'none',
                transition: 'all 150ms',
              }}
            >
              <Icon style={{ width: '14px', height: '14px' }} />
              {label}
            </button>
          ))}
        </div>

        {/* Save as PDF — only shown on Full Report */}
        {view === 'full' && (
          <button
            type="button"
            data-print-keep="true"
            onClick={() => window.print()}
            className="no-print"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 16px',
              borderRadius: '10px',
              background: '#FFFFFF',
              color: '#374151',
              border: '1px solid #E5E7EB',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 150ms',
            }}
          >
            <Printer style={{ width: '14px', height: '14px' }} />
            Save as PDF
          </button>
        )}
      </div>

      {/* Full Report — everything in ONE container */}
      {view === 'full' && (
        <div id="report-printable" style={card}>
          {/* Header block: title + compliance banner */}
          <div className="print-header-block" style={{ padding: '20px 24px 12px 24px' }}>
            {/* Letterhead — print-only, hidden on screen */}
            <div className="print-letterhead">
              <img src="/BakauRadarLogo.jpeg" alt="BakauRadar" />
              <div>
                <p className="brand-name">BakauRadar</p>
                <p className="brand-tagline">Coastal Ecological Risk Intelligence</p>
              </div>
              <div className="brand-meta">
                <div>Report ID: {formData.tree_id ?? 'N/A'}</div>
                <div>{new Date().toLocaleDateString()}</div>
              </div>
            </div>

            <h1 style={{ fontSize: 'clamp(18px, 5vw, 22px)', fontWeight: 700, color: '#111827', margin: 0 }}>
              Mangrove Assessment Report
            </h1>
            <p style={{ fontSize: 'clamp(12px, 2vw, 13px)', color: '#6B7280', marginTop: '2px', marginBottom: '12px' }}>
              Generated: {new Date().toLocaleString()}
            </p>

            <div
              data-print-section
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '14px 18px',
                background: '#ECFDF5',
                border: '1px solid #6EE7B7',
                borderLeft: '4px solid #10B981',
                borderRadius: '12px',
              }}
            >
              <AlertTriangle style={{ width: '16px', height: '16px', color: '#059669', flexShrink: 0, marginTop: '1px' }} />
              <div>
                <p
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#065F46',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    margin: '0 0 2px 0',
                  }}
                >
                  Preliminary AI-Generated Assessment
                </p>
                <p style={{ fontSize: '12px', color: '#047857', margin: 0 }}>
                  Field verification by a qualified environmental officer required.
                </p>
              </div>
            </div>
          </div>

          <Section title="Tree Information">
            <FieldPair label="Tree ID" value={formData.tree_id} />
            <FieldPair label="Species" value={formData.species} />
            <FieldPair label="Inspection Date" value={formData.inspection_date} />
            <FieldPair label="Inspector" value={formData.inspector_name} />
            <FieldPair label="Site Name" value={formData.site_name} />
            <FieldPair label="Plot Code" value={formData.plot_code} />
          </Section>

          <Section title="Physical Measurements">
            <FieldPair label="Height" value={formData.height_m ? `${formData.height_m} m` : null} />
            <FieldPair
              label="Trunk Diameter (DBH)"
              value={formData.trunk_diameter_cm ? `${formData.trunk_diameter_cm} cm` : null}
            />
          </Section>

          <Section title="Condition Assessment">
            <div>
              <p style={fieldLabel}>Tree Condition</p>
              {condition ? (
                <span style={condChip(condition)}>{condition}</span>
              ) : (
                <p style={{ ...fieldValue, color: '#D1D5DB' }}>—</p>
              )}
            </div>
            <FieldPair label="Root Condition" value={formData.root_condition} />
            <FieldPair label="Leaf Condition" value={formData.leaf_condition} />
            <FieldPair label="Soil Condition" value={formData.soil_condition} />
          </Section>

          <Section title="Environmental Observations">
            <FieldPair label="Erosion Signs" value={String(formData.signs_of_erosion ?? '') || null} />
            <FieldPair label="Water Condition" value={String(formData.water_condition ?? '') || null} />
            <div style={{ gridColumn: '1 / -1' }}>
              <FieldPair label="Physical Damage" value={String(formData.physical_damage ?? '') || null} />
            </div>
          </Section>

          <Section title="Risk Assessment Summary" last>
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
          </Section>

          {/* Disclaimer footer — inside the same container */}
          <div
            data-print-section
            className="print-compact-section"
            style={{
              display: 'flex',
              gap: '10px',
              padding: '12px 24px',
              background: '#F9FAFB',
              borderTop: '1px solid #F3F4F6',
            }}
          >
            <Info style={{ width: '15px', height: '15px', color: '#9CA3AF', flexShrink: 0, marginTop: '1px' }} />
            <p style={{ fontSize: '12px', color: '#6B7280', margin: 0, lineHeight: 1.6 }}>
              <strong style={{ color: '#374151' }}>Disclaimer:</strong> This is a preliminary assessment generated by
              AI analysis. Field verification by a qualified environmental officer is required before making any
              management decisions.
            </p>
          </div>
        </div>
      )}

      {/* AI Summary */}
      {view === 'ai' && <AiSummaryPanel assessment={assessment} formData={formData} />}
    </div>
  )
}

export default ReportPage
