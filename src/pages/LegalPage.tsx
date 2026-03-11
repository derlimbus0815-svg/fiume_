import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { fetchPage } from '../services/api'
import type { WPPage } from '../types'

export function LegalPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [page, setPage] = useState<WPPage | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    fetchPage(slug)
      .then(setPage)
      .catch(() => setPage(null))
      .finally(() => setLoading(false))
  }, [slug])

  return (
    <div className="page-container" style={{ background: 'var(--bg)' }}>
      <header
        className="sticky top-0 z-30 px-4 py-3 flex items-center gap-3"
        style={{
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)',
          paddingTop: 'calc(var(--safe-top) + 0.75rem)',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)' }}
        >
          <ArrowLeft size={20} strokeWidth={1.75} />
        </button>
        <h1
          className="text-base font-semibold"
          style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
        >
          {loading ? '…' : page?.title?.rendered?.replace(/<[^>]*>/g, '') || 'Seite'}
        </h1>
      </header>

      <div className="px-4 py-6 max-w-2xl mx-auto">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton rounded h-4" style={{ width: `${60 + Math.random() * 40}%` }} />
            ))}
          </div>
        ) : page ? (
          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: page.content.rendered }}
          />
        ) : (
          <p style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}>
            Seite nicht gefunden.
          </p>
        )}
      </div>
    </div>
  )
}
