'use client'

import React, { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FormGridProps {
  columns?: 1 | 2 | 3
  children: ReactNode
  className?: string
}

export function FormGrid({
  columns = 2,
  children,
  className,
}: FormGridProps) {
  const gridClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  }[columns]

  return (
    <div className={cn(`grid ${gridClass} gap-4`, className)}>
      {children}
    </div>
  )
}

interface FormGroupProps {
  label?: string
  error?: string
  required?: boolean
  children: ReactNode
  className?: string
}

export function FormGroup({
  label,
  error,
  required = false,
  children,
  className,
}: FormGroupProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div>
        {children}
      </div>
      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  )
}

export default FormGrid
