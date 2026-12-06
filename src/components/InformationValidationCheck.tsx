'use client'

import React from 'react'
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ValidationItem {
  field: string
  status: 'complete' | 'incomplete' | 'invalid'
  message?: string
}

interface InformationValidationCheckProps {
  validationItems: ValidationItem[]
  completionPercentage?: number
  className?: string
}

export function InformationValidationCheck({
  validationItems,
  completionPercentage,
  className,
}: InformationValidationCheckProps) {
  const complete = validationItems.filter((item) => item.status === 'complete').length
  const invalid = validationItems.filter((item) => item.status === 'invalid').length
  const percentage = completionPercentage || Math.round((complete / validationItems.length) * 100)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'incomplete':
        return <AlertCircle className="w-5 h-5 text-amber-500" />
      case 'invalid':
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'bg-green-50 border-green-200'
      case 'incomplete':
        return 'bg-amber-50 border-amber-200'
      case 'invalid':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'complete':
        return 'text-green-700'
      case 'incomplete':
        return 'text-amber-700'
      case 'invalid':
        return 'text-red-700'
      default:
        return 'text-gray-700'
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          Information Validation Check
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Overview */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">
              Completion Status
            </span>
            <span className="text-sm font-bold text-green-600">
              {complete}/{validationItems.length} ({percentage}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Summary Badges */}
        <div className="flex gap-3 flex-wrap">
          <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            <p className="text-xs font-medium text-green-700">
              ✓ Complete: {complete}
            </p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <p className="text-xs font-medium text-amber-700">
              ⚠ Incomplete: {validationItems.length - complete - invalid}
            </p>
          </div>
          {invalid > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <p className="text-xs font-medium text-red-700">
                ✕ Invalid: {invalid}
              </p>
            </div>
          )}
        </div>

        {/* Validation Items */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {validationItems.map((item, index) => (
            <div
              key={index}
              className={cn(
                'border rounded-lg p-3 flex items-start gap-3',
                getStatusColor(item.status)
              )}
            >
              <div className="flex-shrink-0 mt-0.5">
                {getStatusIcon(item.status)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn('text-sm font-medium', getStatusText(item.status))}>
                  {item.field}
                </p>
                {item.message && (
                  <p className="text-xs text-gray-600 mt-1">{item.message}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Summary Message */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          {invalid > 0 ? (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
              ⚠️ {invalid} invalid field(s) found. Please correct before generating report.
            </p>
          ) : complete === validationItems.length ? (
            <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded p-2">
              ✓ All fields validated successfully. Ready to generate report!
            </p>
          ) : (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
              ⚠️ {validationItems.length - complete} field(s) incomplete. Continue or generate partial report.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default InformationValidationCheck
