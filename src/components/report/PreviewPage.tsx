'use client'

import React from 'react'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ClipboardList,
  TrendingUp,
} from 'lucide-react'
import type { AssessmentPipelineResponse } from '@/lib/mangrovecare/types'

interface PreviewPageProps {
  assessment: AssessmentPipelineResponse | null
}

// ─── Design tokens (matches Inspection form) ─────────────────────────────────
const card: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.08)',
  padding: '24px',
}

const sectionLabel: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 600,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  color: '#6B7280',
  marginBottom: '16px',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
}

const divider: React.CSSProperties = {
  borderBottom: '1px solid #F3F4F6',
  margin: '0 0 20px 0',
}

function conditionStyles(c?: string): { bg: string; text: string; border: string; dot: string } {
  switch (c?.toUpperCase()) {
    case 'HEALTHY': return { bg: '#ECFDF5', text: '#065F46', border: '#6EE7B7', dot: '#10B981' }
    case 'FAIR':    return { bg: '#FFFBEB', text: '#92400E', border: '#FCD34D', dot: '#F59E0B' }
    case 'POOR':    return { bg: '#FFF7ED', text: '#9A3412', border: '#FCA5A5', dot: '#EF4444' }
    case 'CRITICAL':return { bg: '#FEF2F2', text: '#991B1B', border: '#FCA5A5', dot: '#DC2626' }
    default:        return { bg: '#F9FAFB', text: '#374151', border: '#E5E7EB', dot: '#9CA3AF' }
  }
}

function riskStyles(r?: string): { bg: string; text: string; border: string } {
  switch (r?.toUpperCase()) {
    case 'LOW':    return { bg: '#ECFDF5', text: '#065F46', border: '#6EE7B7' }
    case 'MEDIUM': return { bg: '#FFFBEB', text: '#92400E', border: '#FCD34D' }
    case 'HIGH':   return { bg: '#FEF2F2', text: '#991B1B', border: '#FCA5A5' }
    default:       return { bg: '#F9FAFB', text: '#374151', border: '#E5E7EB' }
  }
}

// ─── Empty state ─────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div style={{ ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '320px', gap: '12px', textAlign: 'center' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ClipboardList style={{ width: '24px', height: '24px', color: '#9CA3AF' }} />
      </div>
      <p style={{ fontSize: '15px', fontWeight: 600, color: '#374151' }}>No assessment yet</p>
      <p style={{ fontSize: '13px', color: '#9CA3AF', maxWidth: '260px', lineHeight: 1.5 }}>
        Fill in the Inspection form and tap "Generate &amp; Save Assessment" to see results here.
      </p>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
export function PreviewPage({ assessment }: PreviewPageProps) {
  if (!assessment) return <EmptyState />

  const { assessment: a, validation } = assessment
  const condStyle  = conditionStyles(a.assigned_condition)
  const riskStyle  = riskStyles(a.preliminary_risk)
  const pct = Math.round(
    ((validation.completeness?.supplied_fields.length ?? 0) /
      (validation.completeness?.total_fields ?? 14)) * 100
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* Page title — responsive font scaling */}
      <div>
        <h1 style={{ fontSize: 'clamp(18px, 5vw, 22px)', fontWeight: 700, color: '#111827', margin: 0 }}>Assessment Summary</h1>
        <p style={{ fontSize: 'clamp(12px, 2vw, 13px)', color: '#6B7280', marginTop: '4px' }}>Quick overview of your mangrove inspection</p>
      </div>

      {/* KPI strip — responsive: 1 col (mobile) → 2 col (tablet) → 3 col (desktop) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>

        {/* Classification */}
        <div style={{ ...card, padding: 'clamp(14px, 3vw, 16px)', borderLeft: `4px solid ${condStyle.dot}` }}>
          <p style={sectionLabel}><TrendingUp style={{ width: '12px', height: '12px' }} /> Classification</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px', marginTop: '6px' }}>
            <span style={{ fontSize: 'clamp(20px, 6vw, 24px)', fontWeight: 700, color: condStyle.text }}>
              {a.assigned_condition ?? 'N/A'}
            </span>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: condStyle.dot, flexShrink: 0 }} />
          </div>
          <p style={{ fontSize: 'clamp(11px, 1.5vw, 12px)', color: '#9CA3AF', margin: 0 }}>Current condition status</p>
        </div>

        {/* Risk Level */}
        <div style={{ ...card, padding: 'clamp(14px, 3vw, 16px)', borderLeft: `4px solid ${riskStyle.border}` }}>
          <p style={sectionLabel}><AlertTriangle style={{ width: '12px', height: '12px' }} /> Risk Level</p>
          <span style={{ fontSize: 'clamp(20px, 6vw, 24px)', fontWeight: 700, color: riskStyle.text, display: 'block', marginTop: '6px' }}>
            {a.preliminary_risk ?? 'N/A'}
          </span>
          <p style={{ fontSize: 'clamp(11px, 1.5vw, 12px)', color: '#9CA3AF', marginTop: '6px', margin: 0 }}>Assessed risk category</p>
        </div>

        {/* Completeness */}
        <div style={{ ...card, padding: 'clamp(14px, 3vw, 16px)', borderLeft: '4px solid #93C5FD' }}>
          <p style={sectionLabel}><CheckCircle2 style={{ width: '12px', height: '12px' }} /> Completeness</p>
          <span style={{ fontSize: 'clamp(20px, 6vw, 24px)', fontWeight: 700, color: '#1D4ED8', display: 'block', marginTop: '6px' }}>{pct}%</span>
          <div style={{ marginTop: '6px', height: '5px', borderRadius: '99px', background: '#DBEAFE', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: '#3B82F6', borderRadius: '99px', transition: 'width 600ms' }} />
          </div>
          <p style={{ fontSize: 'clamp(11px, 1.5vw, 12px)', color: '#9CA3AF', marginTop: '4px', margin: 0 }}>Data entry completion</p>
        </div>
      </div>

      {/* Key Findings — responsive text sizing */}
      <div style={card}>
        <div style={sectionLabel}>
          <CheckCircle2 style={{ width: '13px', height: '13px', color: '#10B981' }} />
          Key Findings
        </div>
        <div style={divider} />
        {a.recommended_actions?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {a.recommended_actions.slice(0, 5).map((action, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: '10px',
                padding: 'clamp(8px, 2vw, 10px) clamp(10px, 3vw, 12px)', 
                background: '#F0FDF4',
                borderRadius: '8px', border: '1px solid #D1FAE5',
              }}>
                <CheckCircle2 style={{ width: '16px', height: '16px', color: '#10B981', flexShrink: 0, marginTop: '1px' }} />
                <span style={{ fontSize: 'clamp(12px, 2vw, 13px)', color: '#374151', lineHeight: 1.5 }}>{action.action}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: '13px', color: '#9CA3AF' }}>No findings available</p>
        )}
      </div>

      {/* Recommended Actions */}
      <div style={card}>
        <div style={sectionLabel}>
          <AlertCircle style={{ width: '13px', height: '13px', color: '#F59E0B' }} />
          Recommended Actions
        </div>
        <div style={divider} />
        {a.recommended_actions?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {a.recommended_actions.map((action, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: '12px',
                padding: '10px 0',
                borderBottom: i < a.recommended_actions.length - 1 ? '1px solid #F3F4F6' : 'none',
              }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
                  background: '#EFF6FF', color: '#2563EB',
                  fontSize: '11px', fontWeight: 700,
                }}>
                  {i + 1}
                </span>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#111827', margin: '0 0 2px 0' }}>{action.category}</p>
                  <p style={{ fontSize: '13px', color: '#6B7280', margin: 0, lineHeight: 1.5 }}>{action.action}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: '13px', color: '#9CA3AF' }}>No recommendations available</p>
        )}
      </div>

      {/* Follow-up */}
      {a.reinspection_interval && (
        <div style={{
          ...card, padding: '16px',
          background: '#FFFBEB', borderLeft: '4px solid #F59E0B',
          border: '1px solid #FDE68A',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Clock style={{ width: '16px', height: '16px', color: '#D97706' }} />
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#92400E', margin: 0 }}>Follow-up Required</p>
          </div>
          <p style={{ fontSize: '14px', fontWeight: 600, color: '#78350F', margin: '0 0 2px 0' }}>
            {a.reinspection_interval}
          </p>
          <p style={{ fontSize: '12px', color: '#B45309', margin: 0 }}>Schedule the next inspection accordingly</p>
        </div>
      )}
    </div>
  )
}

export default PreviewPage
