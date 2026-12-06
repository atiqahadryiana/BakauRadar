'use client'

import React, { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FormSectionProps {
  title: string
  subtitle?: string
  badge?: string
  badgeVariant?: 'green' | 'info'
  required?: boolean
  children: ReactNode
  className?: string
}

export function FormSection({
  title,
  subtitle,
  badge,
  badgeVariant = 'green',
  required = false,
  children,
  className,
}: FormSectionProps) {
  return (
    <div className={cn('mb-6', className)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-green-900 flex items-center gap-2">
            {title}
            {required && <span className="text-red-500">*</span>}
          </h3>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        {badge && (
          <span className={cn(
            'badge text-xs font-semibold px-2 py-1 rounded whitespace-nowrap',
            badgeVariant === 'green' && 'badge-green',
            badgeVariant === 'info' && 'badge-info'
          )}>
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  )
}

export default FormSection
