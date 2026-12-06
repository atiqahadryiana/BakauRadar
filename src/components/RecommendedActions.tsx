'use client'

import React from 'react'
import { CheckCircle, AlertCircle, Lightbulb, AlertTriangle, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ActionItem {
  id: string
  title: string
  description: string
  priority: 'immediate' | 'urgent' | 'important' | 'routine'
  timeline?: string
  responsible?: string
  estimatedCost?: string
}

interface RecommendedActionsProps {
  actions: ActionItem[]
  nextSteps?: string[]
  followUpSchedule?: string
  className?: string
  onGenerateReport?: () => void
}

export function RecommendedActions({
  actions,
  nextSteps = [],
  followUpSchedule,
  className,
  onGenerateReport,
}: RecommendedActionsProps) {
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'immediate':
        return <AlertTriangle className="w-5 h-5 text-red-600" />
      case 'urgent':
        return <AlertCircle className="w-5 h-5 text-orange-600" />
      case 'important':
        return <Lightbulb className="w-5 h-5 text-blue-600" />
      case 'routine':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      default:
        return null
    }
  }

  const getPriorityBg = (priority: string) => {
    switch (priority) {
      case 'immediate':
        return 'bg-red-50 border-red-200'
      case 'urgent':
        return 'bg-orange-50 border-orange-200'
      case 'important':
        return 'bg-blue-50 border-blue-200'
      case 'routine':
        return 'bg-green-50 border-green-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'immediate':
        return 'text-red-700'
      case 'urgent':
        return 'text-orange-700'
      case 'important':
        return 'text-blue-700'
      case 'routine':
        return 'text-green-700'
      default:
        return 'text-gray-700'
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'immediate':
        return 'IMMEDIATE'
      case 'urgent':
        return 'URGENT'
      case 'important':
        return 'IMPORTANT'
      case 'routine':
        return 'ROUTINE'
      default:
        return priority.toUpperCase()
    }
  }

  const immediateCount = actions.filter((a) => a.priority === 'immediate').length
  const urgentCount = actions.filter((a) => a.priority === 'urgent').length
  const importantCount = actions.filter((a) => a.priority === 'important').length
  const routineCount = actions.filter((a) => a.priority === 'routine').length

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-blue-600" />
          Recommended Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Priority Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {immediateCount > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-2">
              <p className="text-xs font-bold text-red-700">{immediateCount} Immediate</p>
            </div>
          )}
          {urgentCount > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-2">
              <p className="text-xs font-bold text-orange-700">{urgentCount} Urgent</p>
            </div>
          )}
          {importantCount > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
              <p className="text-xs font-bold text-blue-700">{importantCount} Important</p>
            </div>
          )}
          {routineCount > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-2">
              <p className="text-xs font-bold text-green-700">{routineCount} Routine</p>
            </div>
          )}
        </div>

        {/* Action Items */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {actions.map((action) => (
            <div
              key={action.id}
              className={cn(
                'border rounded-lg p-3 space-y-2',
                getPriorityBg(action.priority)
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  {getPriorityIcon(action.priority)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className={cn('text-sm font-semibold', getPriorityText(action.priority))}>
                      {action.title}
                    </p>
                    <span className={cn(
                      'text-xs font-bold whitespace-nowrap px-2 py-0.5 rounded',
                      getPriorityText(action.priority)
                    )}>
                      {getPriorityLabel(action.priority)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 mb-2">{action.description}</p>

                  {/* Additional Info */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    {action.timeline && (
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-3 h-3" />
                        <span>{action.timeline}</span>
                      </div>
                    )}
                    {action.responsible && (
                      <div className="text-gray-600">
                        👤 {action.responsible}
                      </div>
                    )}
                    {action.estimatedCost && (
                      <div className="text-gray-600">
                        💰 {action.estimatedCost}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Next Steps */}
        {nextSteps.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900">Next Steps</h4>
            <ol className="space-y-1 ml-4">
              {nextSteps.map((step, index) => (
                <li key={index} className="text-sm text-gray-700 list-decimal">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Follow-up Schedule */}
        {followUpSchedule && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-700">
              <span className="font-semibold">📅 Follow-up Schedule:</span> {followUpSchedule}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2 border-t border-gray-200">
          <Button
            variant="default"
            className="flex-1 bg-green-600 hover:bg-green-700"
            onClick={onGenerateReport}
          >
            Generate Full Report
          </Button>
          <Button
            variant="outline"
            className="flex-1"
          >
            Save Assessment
          </Button>
        </div>

        {/* Footer Note */}
        <div className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded p-2">
          <p>
            <span className="font-semibold">Note:</span> These recommendations are based on current field observations
            and should be reviewed by a qualified environmental officer before implementation.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export default RecommendedActions
