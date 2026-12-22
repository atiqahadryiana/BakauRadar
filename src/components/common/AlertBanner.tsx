'use client'

import React, { ReactNode } from 'react'
import { AlertCircle, CheckCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AlertBannerProps {
  type?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  message?: string
  children?: ReactNode
  className?: string
}

export function AlertBanner({
  type = 'info',
  title,
  message,
  children,
  className,
}: AlertBannerProps) {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4" />
      case 'warning':
      case 'error':
        return <AlertCircle className="w-4 h-4" />
      case 'info':
      default:
        return <Info className="w-4 h-4" />
    }
  }

  const getStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-gradient-to-r from-green-600 to-green-700 text-white'
      case 'warning':
        return 'bg-gradient-to-r from-amber-600 to-amber-700 text-white'
      case 'error':
        return 'bg-gradient-to-r from-red-600 to-red-700 text-white'
      case 'info':
      default:
        return 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
    }
  }

  return (
    <div className={cn(
      'bakauradar-alert-banner',
      getStyles(),
      className
    )}>
      <div className="bakauradar-alert-icon">
        {getIcon()}
      </div>
      <div className="flex-1">
        {title && <div className="bakauradar-alert-title">{title}</div>}
        {message && <p className="text-sm">{message}</p>}
        {children}
      </div>
    </div>
  )
}

export default AlertBanner
