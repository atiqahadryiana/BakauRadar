'use client'

import React from 'react'
import { AlertCircle, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ConditionFinding {
  system: string
  status: 'healthy' | 'fair' | 'poor' | 'critical'
  detail: string
  severity?: 'low' | 'medium' | 'high' | 'critical'
}

interface TreeConditionAnalysisProps {
  findings: ConditionFinding[]
  overallRiskLevel?: 'low' | 'medium' | 'high' | 'critical'
  keyObservations?: string[]
  className?: string
}

export function TreeConditionAnalysis({
  findings,
  overallRiskLevel = 'medium',
  keyObservations = [],
  className,
}: TreeConditionAnalysisProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <TrendingUp className="w-5 h-5 text-green-600" />
      case 'fair':
        return <Minus className="w-5 h-5 text-blue-600" />
      case 'poor':
        return <TrendingDown className="w-5 h-5 text-amber-600" />
      case 'critical':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      default:
        return null
    }
  }

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-50 border-green-200'
      case 'fair':
        return 'bg-blue-50 border-blue-200'
      case 'poor':
        return 'bg-amber-50 border-amber-200'
      case 'critical':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-700'
      case 'fair':
        return 'text-blue-700'
      case 'poor':
        return 'text-amber-700'
      case 'critical':
        return 'text-red-700'
      default:
        return 'text-gray-700'
    }
  }

  const getRiskBg = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 border-green-300'
      case 'medium':
        return 'bg-blue-100 border-blue-300'
      case 'high':
        return 'bg-amber-100 border-amber-300'
      case 'critical':
        return 'bg-red-100 border-red-300'
      default:
        return 'bg-gray-100 border-gray-300'
    }
  }

  const getRiskText = (level: string) => {
    switch (level) {
      case 'low':
        return 'text-green-800'
      case 'medium':
        return 'text-blue-800'
      case 'high':
        return 'text-amber-800'
      case 'critical':
        return 'text-red-800'
      default:
        return 'text-gray-800'
    }
  }

  const riskLabel = {
    low: 'LOW RISK',
    medium: 'MEDIUM RISK',
    high: 'HIGH RISK',
    critical: 'CRITICAL RISK',
  }[overallRiskLevel]

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            Tree Condition Analysis
          </CardTitle>
          <div className={cn(
            'px-3 py-1.5 rounded-lg border font-semibold text-sm',
            getRiskBg(overallRiskLevel),
            getRiskText(overallRiskLevel)
          )}>
            {riskLabel}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Risk Assessment */}
        <div className={cn(
          'border-2 rounded-lg p-4',
          getRiskBg(overallRiskLevel)
        )}>
          <h4 className={cn('text-sm font-semibold mb-2', getRiskText(overallRiskLevel))}>
            Overall Health Status
          </h4>
          <p className={cn('text-sm', getRiskText(overallRiskLevel))}>
            {overallRiskLevel === 'low' && 'Tree is in excellent condition with no immediate concerns.'}
            {overallRiskLevel === 'medium' && 'Tree shows moderate signs of stress. Monitor regularly and implement preventive measures.'}
            {overallRiskLevel === 'high' && 'Tree exhibits significant deterioration. Intervention recommended.'}
            {overallRiskLevel === 'critical' && 'Tree is in critical condition. Immediate action required.'}
          </p>
        </div>

        {/* System-by-System Analysis */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-900">System Assessment</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {findings.map((finding, index) => (
              <div
                key={index}
                className={cn(
                  'border rounded-lg p-3 flex items-start gap-3',
                  getStatusBg(finding.status)
                )}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getStatusIcon(finding.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-medium', getStatusText(finding.status))}>
                    {finding.system}
                  </p>
                  <p className="text-xs text-gray-700 mt-1">{finding.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Observations */}
        {keyObservations.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900">Key Observations</h4>
            <ul className="space-y-1">
              {keyObservations.map((observation, index) => (
                <li key={index} className="flex gap-2 text-sm text-gray-700">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>{observation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Risk Summary */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <p className="text-xs text-gray-600">
              <span className="font-semibold">Note:</span> This analysis is generated from field observations.
              A qualified environmental officer should verify findings before taking action.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default TreeConditionAnalysis
