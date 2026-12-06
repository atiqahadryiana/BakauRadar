'use client'

import React, { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface MeasurementInputProps {
  label: string
  value: string | number
  onChange: (value: string | number) => void
  defaultUnit?: 'm' | 'cm'
  allowedUnits?: ('m' | 'cm')[]
  placeholder?: string
  error?: string
  required?: boolean
  className?: string
}

export function MeasurementInput({
  label,
  value,
  onChange,
  defaultUnit = 'm',
  allowedUnits = ['m', 'cm'],
  placeholder,
  error,
  required = false,
  className,
}: MeasurementInputProps) {
  const [unit, setUnit] = useState<'m' | 'cm'>(defaultUnit)

  const handleUnitToggle = (newUnit: 'm' | 'cm') => {
    if (allowedUnits.includes(newUnit)) {
      setUnit(newUnit)
    }
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {allowedUnits.length > 1 && (
          <div className="flex gap-1 bg-gray-100 p-1 rounded">
            {allowedUnits.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => handleUnitToggle(u)}
                className={cn(
                  'px-2 py-1 text-xs font-medium rounded transition-colors',
                  unit === u
                    ? 'bg-green-600 text-white'
                    : 'bg-transparent text-gray-600 hover:text-gray-900'
                )}
              >
                {u}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="relative">
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || `e.g., ${unit === 'm' ? '15.5' : '45.0'}`}
          step="0.1"
          className={cn(
            'pr-12',
            error && 'border-red-500 focus:ring-red-500'
          )}
          required={required}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500 pointer-events-none">
          {unit}
        </span>
      </div>
      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  )
}

export default MeasurementInput
