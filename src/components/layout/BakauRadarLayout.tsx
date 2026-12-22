'use client'

import React, { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'

interface BakauRadarLayoutProps {
  children: ReactNode
  leftPanel: ReactNode
  onReset?: () => void
}

export function BakauRadarLayout({ children, leftPanel, onReset }: BakauRadarLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-900">
      {/* Header */}
      <header className="bakauradar-header">
        <div className="bakauradar-header-brand">
          <div className="bakauradar-header-leaf">🌿</div>
          <div>
            <div>BakauRadar</div>
            <div className="bakauradar-header-subtitle">Coastal Ecological Risk Intelligence</div>
          </div>
        </div>

        <div className="bakauradar-header-actions">
          <Button 
            variant="outline" 
            size="sm"
            className="text-white border-white hover:bg-white/10"
          >
            📊 Assessment Workbench
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="text-white border-white hover:bg-white/10"
          >
            📋 Inspection Registry
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={onReset}
            className="text-white hover:bg-white/10 gap-1"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Form
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="bakauradar-container">
        {/* Left Panel - Form Input */}
        <div className="bakauradar-left-panel">
          {leftPanel}
        </div>

        {/* Right Panel - Results/Preview */}
        <div className="bakauradar-right-panel">
          {children}
        </div>
      </div>
    </div>
  )
}

export default BakauRadarLayout
