'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-react'
import type { AssessmentPipelineResponse, RawInspectionInput } from '@/lib/mangrovecare/types'

interface ReportPageProps {
  assessment: AssessmentPipelineResponse | null
  formData: RawInspectionInput | null
}

export function ReportPage({ assessment, formData }: ReportPageProps) {
  if (!assessment || !formData) {
    return (
      <div className="flex items-center justify-center min-h-96 text-gray-500">
        <p>No assessment data. Please generate an assessment first.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Compliance Banner */}
      <div className="bg-gradient-to-r from-gray-800 to-green-900 text-white p-4 rounded-lg flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 mt-1 flex-shrink-0" />
        <div>
          <p className="font-semibold">🔍 PRELIMINARY AI-GENERATED ASSESSMENT</p>
          <p className="text-sm mt-1">Field verification by a qualified environmental officer required.</p>
        </div>
      </div>

      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Mangrove Assessment Report</h1>
        <p className="text-gray-600 mt-2">Generated: {new Date().toLocaleString()}</p>
      </div>

      {/* Tree Information */}
      <Card>
        <CardHeader>
          <CardTitle>Tree Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Tree ID</p>
              <p className="font-medium">{formData.tree_id || 'Not recorded'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Species</p>
              <p className="font-medium">{formData.species || 'Not recorded'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Inspection Date</p>
              <p className="font-medium">{formData.inspection_date || 'Not recorded'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Inspector</p>
              <p className="font-medium">{formData.inspector_name || 'Not recorded'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Site Name</p>
              <p className="font-medium">{formData.site_name || 'Not recorded'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Plot Code</p>
              <p className="font-medium">{formData.plot_code || 'Not recorded'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Physical Measurements */}
      <Card>
        <CardHeader>
          <CardTitle>Physical Measurements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Height</p>
              <p className="font-medium">{formData.height_m ? `${formData.height_m} m` : '— m'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Trunk Diameter</p>
              <p className="font-medium">{formData.trunk_diameter_cm ? `${formData.trunk_diameter_cm} cm` : '— cm'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Condition Assessment */}
      <Card>
        <CardHeader>
          <CardTitle>Condition Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Tree Condition</p>
              <p className="font-medium">{formData.tree_condition || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Root Condition</p>
              <p className="font-medium">{formData.root_condition || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Leaf Condition</p>
              <p className="font-medium">{formData.leaf_condition || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Soil Condition</p>
              <p className="font-medium">{formData.soil_condition || '—'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Environmental Observations */}
      <Card>
        <CardHeader>
          <CardTitle>Environmental Observations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Erosion Signs</p>
              <p className="font-medium">{formData.signs_of_erosion || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Water Condition</p>
              <p className="font-medium">{formData.water_condition || '—'}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Physical Damage</p>
              <p className="font-medium">{formData.physical_damage || '—'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Assessment Summary */}
      <Card className="border-2 border-orange-300 bg-orange-50">
        <CardHeader>
          <CardTitle className="text-orange-900">Risk Assessment Summary</CardTitle>
        </CardHeader>
        <CardContent className="text-orange-900">
          <p className="font-semibold">
            Preliminary Risk: <span className="text-lg">{assessment.assessment.preliminary_risk || 'N/A'}</span>
          </p>
          {assessment.rules.reinspection_interval && (
            <p className="mt-2">Follow-up Required: {assessment.rules.reinspection_interval}</p>
          )}
        </CardContent>
      </Card>

      {/* Footer Disclaimer */}
      <div className="text-sm text-gray-600 p-4 bg-gray-50 rounded border border-gray-200">
        <p>
          <strong>Disclaimer:</strong> This is a preliminary assessment generated by AI analysis. 
          Field verification by a qualified environmental officer is required before making any 
          management decisions. All findings should be validated through direct field inspection.
        </p>
      </div>
    </div>
  )
}

export default ReportPage
