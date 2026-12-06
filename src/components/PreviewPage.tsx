'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react'
import type { AssessmentPipelineResponse } from '@/lib/mangrovecare/types'

interface PreviewPageProps {
  assessment: AssessmentPipelineResponse | null
}

export function PreviewPage({ assessment }: PreviewPageProps) {
  if (!assessment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No assessment data. Please generate an assessment first.</p>
      </div>
    )
  }

  const getRiskColor = (risk?: string) => {
    switch (risk?.toUpperCase()) {
      case 'LOW':
        return 'bg-emerald-50 border-emerald-200 text-emerald-900'
      case 'MEDIUM':
        return 'bg-amber-50 border-amber-200 text-amber-900'
      case 'HIGH':
        return 'bg-red-50 border-red-200 text-red-900'
      default:
        return 'bg-slate-50 border-slate-200 text-slate-900'
    }
  }

  const getConditionColor = (condition?: string) => {
    switch (condition?.toUpperCase()) {
      case 'HEALTHY':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200'
      case 'FAIR':
        return 'bg-amber-50 text-amber-900 border-amber-200'
      case 'POOR':
      case 'CRITICAL':
        return 'bg-red-50 text-red-900 border-red-200'
      default:
        return 'bg-slate-50 text-slate-900 border-slate-200'
    }
  }

  const getConditionBadgeClass = (condition?: string) => {
    switch (condition?.toUpperCase()) {
      case 'HEALTHY':
        return 'bg-emerald-500'
      case 'FAIR':
        return 'bg-amber-500'
      case 'POOR':
      case 'CRITICAL':
        return 'bg-red-500'
      default:
        return 'bg-slate-500'
    }
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-primary mb-2">Assessment Summary</h1>
        <p className="text-muted-foreground">Quick overview of your mangrove inspection</p>
      </div>

      {/* KPI Cards - Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Classification Card */}
        <Card className={`border-l-4 ${getConditionColor(assessment.assessment.assigned_condition)}`}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Classification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-3">
              <div className={`text-4xl font-bold ${getConditionColor(assessment.assessment.assigned_condition)}`}>
                {assessment.assessment.assigned_condition || 'N/A'}
              </div>
              <div className={`w-3 h-3 rounded-full ${getConditionBadgeClass(assessment.assessment.assigned_condition)}`} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">Current condition status</p>
          </CardContent>
        </Card>

        {/* Risk Level Card */}
        <Card className={`border-l-4 ${getRiskColor(assessment.assessment.preliminary_risk)}`}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Risk Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-3">
              <div className={`text-4xl font-bold ${getRiskColor(assessment.assessment.preliminary_risk)}`}>
                {assessment.assessment.preliminary_risk || 'N/A'}
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Assessed risk category</p>
          </CardContent>
        </Card>

        {/* Completeness Card */}
        <Card className="border-l-4 border-blue-200 bg-blue-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Completeness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-3">
              <div className="text-4xl font-bold text-blue-900">
                {Math.round(
                  ((assessment.validation.completeness?.supplied_fields.length || 0) /
                    (assessment.validation.completeness?.total_fields || 14)) *
                    100
                )}
                %
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Data entry completion</p>
          </CardContent>
        </Card>
      </div>

      {/* Key Findings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-success" />
            Key Findings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {assessment.rules.recommended_actions && assessment.rules.recommended_actions.length > 0 ? (
            <ul className="space-y-3">
              {assessment.rules.recommended_actions.slice(0, 5).map((action, idx) => (
                <li key={idx} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground">{action.action}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No findings available</p>
          )}
        </CardContent>
      </Card>

      {/* Recommended Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-info" />
            Recommended Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {assessment.rules.recommended_actions && assessment.rules.recommended_actions.length > 0 ? (
            <ul className="space-y-2">
              {assessment.rules.recommended_actions.map((action, idx) => (
                <li key={idx} className="flex items-start gap-2 pb-2 border-b border-border last:border-b-0">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-medium flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-medium text-sm text-foreground">{action.category}</p>
                    <p className="text-sm text-muted-foreground">{action.action}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No recommendations available</p>
          )}
        </CardContent>
      </Card>

      {/* Follow-up Information */}
      {assessment.rules.reinspection_interval && (
        <Card className="border-l-4 border-warning bg-amber-50">
          <CardHeader>
            <CardTitle className="text-warning">Follow-up Required</CardTitle>
          </CardHeader>
          <CardContent className="text-warning">
            <p className="font-medium">{assessment.rules.reinspection_interval}</p>
            <p className="text-sm mt-2 text-amber-800">Schedule the next inspection accordingly</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default PreviewPage
