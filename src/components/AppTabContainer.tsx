'use client'

import React, { useState, useCallback } from 'react'
import { Leaf, Eye, FileText, Download, RotateCcw, Menu, X, ChevronDown } from 'lucide-react'
import dynamic from 'next/dynamic'
import MangroveCareApp from '@/components/MangroveCareApp'
import { PreviewPage } from '@/components/PreviewPage'
import { ReportPage } from '@/components/ReportPage'
import { ExportPage } from '@/components/ExportPage'
import type { AssessmentPipelineResponse, RawInspectionInput } from '@/lib/mangrovecare/types'
import { cn } from '@/lib/utils'

const ThemeToggle = dynamic(() => import('@/components/ThemeToggle').then(mod => ({ default: mod.ThemeToggle })), { ssr: false })

type TabId = 'inspection' | 'preview' | 'report' | 'export'

const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'inspection', label: 'Inspection', icon: Leaf },
  { id: 'preview', label: 'Preview', icon: Eye },
  { id: 'report', label: 'Report', icon: FileText },
  { id: 'export', label: 'Export & Share', icon: Download },
]

export function AppTabContainer() {
  const [activeTab, setActiveTab] = useState<TabId>('inspection')
  const [assessment, setAssessment] = useState<AssessmentPipelineResponse | null>(null)
  const [formData, setFormData] = useState<RawInspectionInput | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [registryCount, setRegistryCount] = useState(0)

  const handleAssessmentGenerated = useCallback(
    (data: RawInspectionInput, result: AssessmentPipelineResponse) => {
      setFormData(data)
      setAssessment(result)
      setActiveTab('preview')
    },
    []
  )

  const handleTabChange = useCallback((tabId: TabId) => {
    setActiveTab(tabId)
    setMobileMenuOpen(false)
  }, [])

  const handleResetForm = useCallback(() => {
    setFormData(null)
    setAssessment(null)
    setActiveTab('inspection')
  }, [])

  return (
    <div className="min-h-screen token-bg-surface">
      {/* Header */}
      <header className="sticky top-0 z-50 token-bg-surface border-b token-border-default token-shadow-md">
        <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
          {/* Header Top Row */}
          <div className="flex items-center justify-between h-16">
            {/* Left: Logo & Branding */}
            <div className="flex items-center gap-3 flex-1">
              <div className="flex items-center justify-center w-10 h-10 token-bg-surface-2 rounded-lg">
                <Leaf className="w-6 h-6 token-text-primary" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-lg font-semibold token-text-primary">BakauRadar</h1>
                <p className="text-xs token-text-muted">Coastal Ecological Risk Intelligence</p>
              </div>
            </div>

            {/* Right: Action Buttons & Theme Toggle */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Inspection Registry Button */}
              <button 
                aria-label="Inspection Registry"
                title="View inspection registry"
                className={cn(
                  'flex items-center gap-2 px-3 py-2 h-10 rounded-lg',
                  'token-bg-surface-2 token-border-default border',
                  'token-text-primary text-sm font-medium',
                  'token-transition-colors hover:token-bg-surface',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                )}
              >
                <ChevronDown className="w-4 h-4" />
                <span>Registry</span>
                <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 text-xs font-semibold token-bg-surface token-text-primary rounded-full">
                  {registryCount}
                </span>
              </button>

              {/* Reset Form Button */}
              <button 
                onClick={handleResetForm}
                aria-label="Reset form"
                title="Clear form and start new assessment"
                className={cn(
                  'flex items-center gap-2 px-3 py-2 h-10 rounded-lg',
                  'bg-[var(--color-primary)] text-[var(--color-primary-contrast)] text-sm font-medium',
                  'token-transition-colors hover:bg-[var(--color-primary-hover)]',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                )}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
                className="sm:hidden inline-flex items-center justify-center w-10 h-10 token-bg-surface-2 token-border-default border rounded-lg token-text-primary"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <nav 
            role="tablist"
            className={cn(
              'flex overflow-x-auto border-t token-border-default',
              'sm:gap-1'
            )}
          >
            {tabs.map((tab) => {
              const TabIcon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${tab.label} tab`}
                  className={cn(
                    'flex items-center gap-2 px-4 py-3 text-sm font-medium',
                    'whitespace-nowrap',
                    'token-transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    isActive
                      ? 'token-text-primary border-b-2 border-[var(--color-primary)]'
                      : 'token-text-secondary border-b-2 border-transparent hover:token-text-primary'
                  )}
                >
                  <TabIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="mx-auto max-w-[760px] px-4 sm:px-6 py-8">
          <div className="animate-fade-in">
            {activeTab === 'inspection' && (
              <MangroveCareApp onAssessmentGenerated={handleAssessmentGenerated} />
            )}
            {activeTab === 'preview' && <PreviewPage assessment={assessment} />}
            {activeTab === 'report' && <ReportPage assessment={assessment} formData={formData} />}
            {activeTab === 'export' && <ExportPage assessment={assessment} formData={formData} />}
          </div>
        </div>
      </main>

      {/* Fade-in animation */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .animate-fade-in {
          animation: fadeIn var(--transition-fast) var(--easing);
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-fade-in {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}

export default AppTabContainer
