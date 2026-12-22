'use client'

import React, { useState, useCallback } from 'react'
import { Leaf, Eye, FileText, RotateCcw, Menu, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import InspectionForm from '@/components/inspection/InspectionForm'
import { PreviewPage } from '@/components/report/PreviewPage'
import { ReportPage } from '@/components/report/ReportPage'
import type { AssessmentPipelineResponse, RawInspectionInput } from '@/lib/mangrovecare/types'
import { cn } from '@/lib/utils'

const ThemeToggle = dynamic(() => import('@/components/layout/ThemeToggle').then(mod => ({ default: mod.ThemeToggle })), { ssr: false })

type TabId = 'inspection' | 'preview' | 'report'

const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'inspection', label: 'Inspection', icon: Leaf },
  { id: 'preview', label: 'Preview', icon: Eye },
  { id: 'report', label: 'Report', icon: FileText },
]

export function AppTabContainer() {
  const [activeTab, setActiveTab] = useState<TabId>('inspection')
  const [assessment, setAssessment] = useState<AssessmentPipelineResponse | null>(null)
  const [formData, setFormData] = useState<RawInspectionInput | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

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
      {/* Global background — visible on all tabs */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: "url('/BakauBackground.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed",
          filter: "blur(1px)",
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ backgroundColor: "rgba(244, 247, 245, 0.55)" }}
        aria-hidden="true"
      />
      {/* Header */}
      <header className="no-print sticky top-0 z-50 token-bg-surface border-b token-border-default token-shadow-md">
        <div className="mx-auto max-w-full sm:max-w-[760px] lg:max-w-[900px] px-4 sm:px-6 lg:px-8">
          {/* Header Top Row */}
          <div className="flex items-center justify-between h-16">
            {/* Left: Logo & Branding — responsive text and spacing */}
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <div className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src="/BakauRadarLogo.jpeg"
                  alt="BakauRadar logo"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <h1 className="text-base sm:text-lg font-semibold token-text-primary truncate">BakauRadar</h1>
                <p className="text-xs token-text-muted truncate">Coastal Ecological Risk Intelligence</p>
              </div>
            </div>

            {/* Right: Action Buttons & Theme Toggle */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Reset Form Button — responsive label hiding */}
              <button 
                onClick={handleResetForm}
                aria-label="Reset form"
                title="Clear form and start new assessment"
                className={cn(
                  'flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 h-10 rounded-lg',
                  'bg-[var(--color-primary)] text-[var(--color-primary-contrast)] text-xs sm:text-sm font-medium',
                  'token-transition-colors hover:bg-[var(--color-primary-hover)]',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  'flex-shrink-0'
                )}
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Reset</span>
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

          {/* Tab Navigation — responsive layout with horizontal scroll on mobile */}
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
                    'flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium',
                    'whitespace-nowrap flex-shrink-0',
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

      {/* Main Content — responsive max-width and padding */}
      <main className="flex-1 relative z-10">
        <div className="mx-auto max-w-full sm:max-w-[760px] lg:max-w-[900px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="animate-fade-in">
            {activeTab === 'inspection' && (
              <InspectionForm onAssessmentGenerated={handleAssessmentGenerated} />
            )}
            {activeTab === 'preview' && <PreviewPage assessment={assessment} />}
            {activeTab === 'report' && <ReportPage assessment={assessment} formData={formData} />}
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
