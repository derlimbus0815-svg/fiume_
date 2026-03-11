import { useRef, useEffect } from 'react'
import type { Category } from '../../types'

interface ScrollTabsProps {
  categories: Category[]
  activeId: number | null
  onSelect: (id: number | null) => void
  className?: string
}

export function ScrollTabs({ categories, activeId, onSelect, className = '' }: ScrollTabsProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)

  // Scroll active tab into view on change
  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      const container = containerRef.current
      const el = activeRef.current
      const left = el.offsetLeft - container.offsetWidth / 2 + el.offsetWidth / 2
      container.scrollTo({ left, behavior: 'smooth' })
    }
  }, [activeId])

  const allTab = { id: null, name: 'Alle', slug: 'alle' }
  const tabs = [allTab, ...categories]

  return (
    <div
      ref={containerRef}
      className={`scroll-x flex gap-2 px-4 py-3 ${className}`}
      role="tablist"
      aria-label="Rubriken"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId
        return (
          <button
            key={tab.id ?? 'all'}
            ref={isActive ? activeRef : undefined}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab.id)}
            className="flex-shrink-0 px-4 py-2 rounded-pill text-sm font-medium transition-all duration-200 whitespace-nowrap"
            style={{
              background: isActive ? 'var(--gold)' : 'var(--bg-card)',
              color: isActive ? '#1a1a1a' : 'var(--text-secondary)',
              border: isActive ? 'none' : '1px solid var(--border)',
              fontFamily: 'Inter, sans-serif',
              fontWeight: isActive ? 600 : 400,
              transform: isActive ? 'scale(1.02)' : 'scale(1)',
              boxShadow: isActive ? '0 2px 8px rgba(212,175,55,0.3)' : 'none',
              minHeight: '36px',
            }}
          >
            {tab.name}
          </button>
        )
      })}
    </div>
  )
}
