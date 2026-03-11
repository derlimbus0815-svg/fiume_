import { useState, useEffect, useRef } from 'react'
import { Search as SearchIcon, X } from 'lucide-react'
import { searchPosts } from '../services/api'
import { PostCard } from '../components/PostCard'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import type { Post } from '../types'

export function Search() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Auto-focus on mount
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 150)
  }, [])

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!query.trim()) {
      setResults([])
      setSearched(false)
      return
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      setSearched(true)
      try {
        const res = await searchPosts(query)
        setResults(res)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 400)

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query])

  const clearQuery = () => {
    setQuery('')
    setResults([])
    setSearched(false)
    inputRef.current?.focus()
  }

  return (
    <div className="page-container" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-30 px-4 pb-3"
        style={{
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)',
          paddingTop: 'calc(var(--safe-top) + 1rem)',
        }}
      >
        <h1
          className="text-xl font-semibold mb-4"
          style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
        >
          Suche
        </h1>

        {/* Search input */}
        <div className="relative">
          <SearchIcon
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            ref={inputRef}
            type="search"
            className="input-field"
            placeholder="Artikel, Autoren, Themen suchen…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: '2.5rem', paddingRight: query ? '2.5rem' : '1rem' }}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          {query && (
            <button
              onClick={clearQuery}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <div className="px-4 pt-4">
        {/* Loading */}
        {loading && <LoadingSpinner label="Suche läuft…" />}

        {/* Results */}
        {!loading && searched && results.length > 0 && (
          <>
            <p
              className="text-xs mb-4"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              {results.length} {results.length === 1 ? 'Ergebnis' : 'Ergebnisse'} für „{query}"
            </p>
            <div className="space-y-4">
              {results.map((post) => (
                <PostCard key={post.id} post={post} variant="default" />
              ))}
            </div>
          </>
        )}

        {/* No results */}
        {!loading && searched && results.length === 0 && query && (
          <div className="text-center py-12">
            <div
              className="text-5xl mb-4"
              style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text-muted)' }}
            >
              ~
            </div>
            <p
              className="text-base font-display italic mb-2"
              style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif' }}
            >
              Keine Ergebnisse gefunden.
            </p>
            <p
              className="text-sm"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              Versuche es mit anderen Begriffen.
            </p>
          </div>
        )}

        {/* Default state */}
        {!loading && !searched && (
          <div className="text-center py-16">
            <SearchIcon
              size={40}
              className="mx-auto mb-4"
              style={{ color: 'var(--border-light)', strokeWidth: 1 }}
            />
            <p
              className="text-base italic font-display mb-2"
              style={{ color: 'var(--text-muted)', fontFamily: 'Cormorant Garamond, serif' }}
            >
              Was möchtest du lesen?
            </p>
            <p
              className="text-sm"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              Suche nach Artikeln, Themen oder Autor:innen
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
