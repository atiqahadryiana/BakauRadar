'use client'

import React, { useState } from 'react'
import { Ruler } from 'lucide-react'
import { FormGrid } from '@/components/FormGrid'
import MeasurementInput from './MeasurementInput'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface MeasurementSectionProps {
  title?: string
  measurements: {
    heightM?: { value: string; onChange: (v: string | number) => void }
    diameterCm?: { value: string; onChange: (v: string | number) => void }
    canopyArea?: { value: string; onChange: (v: string | number) => void }
    rootSpread?: { value: string; onChange: (v: string | number) => void }
  }
  errors?: {
    heightM?: string
    diameterCm?: string
    canopyArea?: string
    rootSpread?: string
  }
}

export function MeasurementSection({
  title = 'Physical Measurements',
  measurements,
  errors = {},
}: MeasurementSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ruler className="w-5 h-5 text-green-600" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <FormGrid columns={2}>
          {measurements.heightM && (
            <MeasurementInput
              label="Height"
              value={measurements.heightM.value}
              onChange={measurements.heightM.onChange}
              defaultUnit="m"
              allowedUnits={['m', 'cm']}
              placeholder="e.g., 15.5"
              error={errors.heightM}
              required
            />
          )}

          {measurements.diameterCm && (
            <MeasurementInput
              label="Trunk Diameter"
              value={measurements.diameterCm.value}
              onChange={measurements.diameterCm.onChange}
              defaultUnit="cm"
              allowedUnits={['cm', 'm']}
              placeholder="e.g., 45.0"
              error={errors.diameterCm}
              required
            />
          )}

          {measurements.canopyArea && (
            <MeasurementInput
              label="Canopy Area"
              value={measurements.canopyArea.value}
              onChange={measurements.canopyArea.onChange}
              defaultUnit="m"
              allowedUnits={['m', 'cm']}
              placeholder="e.g., 150.0"
              error={errors.canopyArea}
            />
          )}

          {measurements.rootSpread && (
            <MeasurementInput
              label="Root Spread"
              value={measurements.rootSpread.value}
              onChange={measurements.rootSpread.onChange}
              defaultUnit="m"
              allowedUnits={['m', 'cm']}
              placeholder="e.g., 8.0"
              error={errors.rootSpread}
            />
          )}
        </FormGrid>
      </CardContent>
    </Card>
  )
}

export default MeasurementSection
