'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from '@/lib/theme/ThemeProvider'
import { cn } from '@/lib/utils'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close menu on escape or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme)
    setIsOpen(false)
  }

  const getIcon = () => {
    switch (theme) {
      case 'dark':
        return <Moon className="w-5 h-5" />
      case 'light':
        return <Sun className="w-5 h-5" />
      default:
        return <Monitor className="w-5 h-5" />
    }
  }

  const getLabel = () => {
    switch (theme) {
      case 'dark':
        return 'Dark'
      case 'light':
        return 'Light'
      default:
        return 'System'
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Theme: ${getLabel()}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={cn(
          'inline-flex items-center justify-center',
          'h-9 w-9 rounded-lg',
          'token-bg-surface-2 token-border-default border',
          'token-text-primary',
          'token-transition-colors',
          'hover:token-bg-surface',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        )}
      >
        {getIcon()}
      </button>

      {isOpen && (
        <div
          role="menu"
          className={cn(
            'absolute right-0 mt-2 w-32',
            'token-bg-surface token-border-default border rounded-lg',
            'shadow-md',
            'z-50'
          )}
        >
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button
              key={t}
              role="menuitem"
              onClick={() => handleThemeChange(t)}
              className={cn(
                'w-full text-left px-4 py-2.5',
                'flex items-center gap-2',
                'text-sm font-medium',
                'token-transition-colors',
                theme === t ? 'token-bg-surface-2 token-text-primary' : 'token-text-secondary hover:token-bg-surface-2',
                'first:rounded-t-md last:rounded-b-md'
              )}
            >
              {t === 'light' && <Sun className="w-4 h-4" />}
              {t === 'dark' && <Moon className="w-4 h-4" />}
              {t === 'system' && <Monitor className="w-4 h-4" />}
              <span className="capitalize">{t}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
