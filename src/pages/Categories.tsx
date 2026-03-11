import { useEffect, useState } from 'react'
import { fetchPosts, fetchCategories } from '../services/api'
import { useStore } from '../store'
import { PostCard } from '../components/PostCard'
import { ScrollTabs } from '../components/ui/ScrollTabs'
import { PostCardSkeletonList } from '../components/ui/LoadingSpinner'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import type { Post } from '../types'

export function Categories() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const categories = useStore((s) => s.categories)
  const setCategories = useStore((s) => s.setCategories)
  const activeCategoryId = useStore((s) => s.activeCategoryId)
  const setActiveCategoryId = useStore((s) => s.setActiveCategoryId)

  useEffect(() => {
    if (categories.length === 0) {
      fetchCategories().then(setCategories).catch(() => {})
    }
  }, [categories.length, setCategories])

  useEffect(() => {
    setLoading(true)
    setPosts([])
    setPage(1)
    setHasMore(true)

    fetchPosts(1, 12, activeCategoryId ?? undefined)
      .then(({ posts: p, totalPages }) => {
        setPosts(p)
        setHasMore(1 < totalPages)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [activeCategoryId])

  const loadMore = async () => {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    const nextPage = page + 1
    const { posts: more, totalPages } = await fetchPosts(nextPage, 12, activeCategoryId ?? undefined)
    setPosts((p) => [...p, ...more])
    setHasMore(nextPage < totalPages)
    setPage(nextPage)
    setLoadingMore(false)
  }

  const activeCategory = categories.find((c) => c.id === activeCategoryId)

  return (
    <div className="page-container" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-30"
        style={{
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)',
          paddingTop: 'calc(var(--safe-top) + 0px)',
        }}
      >
        <div
          className="flex items-center justify-between px-4 pt-4 pb-1"
        >
          <div>
            <h1
              className="text-xl font-semibold"
              style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
            >
              {activeCategory ? activeCategory.name : 'Rubriken'}
            </h1>
            {activeCategory && (
              <p
                className="text-xs"
                style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
              >
                {activeCategory.count} {activeCategory.count === 1 ? 'Artikel' : 'Artikel'}
              </p>
            )}
          </div>
          <ThemeToggle />
        </div>
        <ScrollTabs
          categories={categories}
          activeId={activeCategoryId}
          onSelect={setActiveCategoryId}
        />
      </header>

      {/* Category overview (when "Alle" is selected) */}
      {!activeCategoryId && !loading && categories.length > 0 && (
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="gold-line" />
            <span
              className="text-xs uppercase tracking-widest"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              Alle Themen
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className="rounded-card p-4 text-left transition-all active:scale-95"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                }}
              >
                <p
                  className="font-semibold text-sm mb-1"
                  style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
                >
                  {cat.name}
                </p>
                <p
                  className="text-xs"
                  style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
                >
                  {cat.count} Artikel
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Posts */}
      {loading ? (
        <div className="pt-4">
          <PostCardSkeletonList count={4} />
        </div>
      ) : (
        <div className="grid gap-4 px-4 pt-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} variant="default" />
          ))}
        </div>
      )}

      {/* Load more */}
      {hasMore && !loading && posts.length > 0 && (
        <div className="flex justify-center py-6">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="btn-secondary px-8"
          >
            {loadingMore ? 'Lädt…' : 'Mehr laden'}
          </button>
        </div>
      )}

      {!hasMore && posts.length > 0 && (
        <div className="text-center py-8">
          <div className="gold-line mx-auto mb-3" />
          <p
            className="text-sm italic"
            style={{ color: 'var(--text-muted)', fontFamily: 'Cormorant Garamond, serif' }}
          >
            Alle Artikel dieser Rubrik gelesen.
          </p>
        </div>
      )}
    </div>
  )
}
