import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
  size?: number
  fullscreen?: boolean
  label?: string
}

export function LoadingSpinner({ size = 28, fullscreen = false, label }: LoadingSpinnerProps) {
  if (fullscreen) {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center z-50"
        style={{ background: 'var(--bg)' }}
      >
        <div
          className="relative flex items-center justify-center"
          style={{ width: 64, height: 64 }}
        >
          <Loader2
            size={40}
            className="animate-spin"
            style={{ color: 'var(--gold)', strokeWidth: 1.5 }}
          />
        </div>
        <p
          className="mt-4 text-sm font-display italic"
          style={{ color: 'var(--text-muted)', fontFamily: 'Cormorant Garamond, serif' }}
        >
          {label || 'Laden…'}
        </p>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center py-8" aria-label="Laden">
      <Loader2
        size={size}
        className="animate-spin"
        style={{ color: 'var(--gold)', strokeWidth: 1.5 }}
      />
    </div>
  )
}

// ────────────────────────────────────────────────────────────
// Skeleton Card Loaders
// ────────────────────────────────────────────────────────────

export function PostCardSkeleton() {
  return (
    <div
      className="rounded-card overflow-hidden"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <div className="skeleton w-full" style={{ height: 180 }} />
      <div className="p-4 space-y-3">
        <div className="skeleton rounded h-3 w-1/3" />
        <div className="skeleton rounded h-5 w-full" />
        <div className="skeleton rounded h-5 w-4/5" />
        <div className="skeleton rounded h-3 w-1/2" />
      </div>
    </div>
  )
}

export function PostCardSkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 px-4">
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function HeroSkeleton() {
  return (
    <div
      className="w-full relative"
      style={{ height: '100dvh', background: 'var(--bg-card)' }}
    >
      <div className="skeleton absolute inset-0" />
      <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
        <div className="skeleton rounded h-3 w-24" />
        <div className="skeleton rounded h-8 w-full" />
        <div className="skeleton rounded h-8 w-4/5" />
        <div className="skeleton rounded h-4 w-1/2" />
      </div>
    </div>
  )
}

export function ArticleSkeleton() {
  return (
    <div className="page-container px-4 max-w-2xl mx-auto">
      <div className="skeleton rounded-card w-full mb-6" style={{ height: 240 }} />
      <div className="space-y-3 mb-6">
        <div className="skeleton rounded h-3 w-1/4" />
        <div className="skeleton rounded h-7 w-full" />
        <div className="skeleton rounded h-7 w-3/4" />
        <div className="skeleton rounded h-4 w-1/3" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton rounded h-4 w-full" />
            <div className="skeleton rounded h-4 w-11/12" />
            <div className="skeleton rounded h-4 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  )
}
