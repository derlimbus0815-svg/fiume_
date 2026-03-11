import { useEffect, useState, useCallback, useRef } from 'react'
import { RefreshCw } from 'lucide-react'
import { fetchPosts, fetchCategories } from '../services/api'
import { useStore } from '../store'
import { HeroPost } from '../components/HeroPost'
import { PostCard } from '../components/PostCard'
import { ScrollTabs } from '../components/ui/ScrollTabs'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { HeroSkeleton, PostCardSkeletonList } from '../components/ui/LoadingSpinner'
import type { Post } from '../types'

export function Home() {
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const categories = useStore((s) => s.categories)
  const setCategories = useStore((s) => s.setCategories)
  const activeCategoryId = useStore((s) => s.activeCategoryId)
  const setActiveCategoryId = useStore((s) => s.setActiveCategoryId)
  const addToast = useStore((s) => s.addToast)

  const observerRef = useRef<IntersectionObserver | null>(null)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const loadPosts = useCallback(async (p: number, catId: number | null, reset = false) => {
    if (p === 1) setLoading(true)
    else setLoadingMore(true)
    setError(null)

    try {
      const { posts: newPosts, totalPages } = await fetchPosts(p, 12, catId ?? undefined)
      setPosts((prev) => reset || p === 1 ? newPosts : [...prev, ...newPosts])
      setHasMore(p < totalPages)
      setPage(p)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Fehler beim Laden'
      setError(msg)
      if (p > 1) addToast(msg, 'error')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [addToast])

  // Initial load + category change
  useEffect(() => {
    setPosts([])
    setPage(1)
    setHasMore(true)
    loadPosts(1, activeCategoryId, true)
  }, [activeCategoryId]) // eslint-disable-line

  // Load categories once
  useEffect(() => {
    if (categories.length > 0) return
    fetchCategories().then(setCategories).catch(() => {})
  }, [categories.length, setCategories])

  // Infinite scroll sentinel
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect()
    if (!hasMore || loading) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore) {
          loadPosts(page + 1, activeCategoryId)
        }
      },
      { rootMargin: '200px' }
    )

    if (sentinelRef.current) observerRef.current.observe(sentinelRef.current)
    return () => observerRef.current?.disconnect()
  }, [page, hasMore, loading, loadingMore, activeCategoryId, loadPosts])

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadPosts(1, activeCategoryId, true)
    setRefreshing(false)
  }

  const heroPost = posts[0]
  const restPosts = posts.slice(1)

  return (
    <div className="page-container min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Hero Section */}
      {loading ? (
        <HeroSkeleton />
      ) : error && posts.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center p-8 text-center"
          style={{ minHeight: '40vh' }}
        >
          <p className="text-lg mb-4" style={{ color: 'var(--text-muted)' }}>
            Verbindung nicht möglich
          </p>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            {error}
          </p>
          <button onClick={handleRefresh} className="btn-primary gap-2">
            <RefreshCw size={16} />
            Erneut versuchen
          </button>
        </div>
      ) : heroPost ? (
        <HeroPost post={heroPost} />
      ) : null}

      {/* Category tabs */}
      {!loading && (
        <div
          className="sticky z-20 top-0"
          style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-center justify-between pr-4">
            <ScrollTabs
              categories={categories}
              activeId={activeCategoryId}
              onSelect={setActiveCategoryId}
              className="flex-1"
            />
            <ThemeToggle />
          </div>
        </div>
      )}

      {/* Section label */}
      {!loading && restPosts.length > 0 && (
        <div className="px-4 pt-6 pb-2 flex items-center gap-3">
          <div className="gold-line" />
          <span
            className="text-xs uppercase tracking-widest font-semibold"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            {activeCategoryId
              ? categories.find((c) => c.id === activeCategoryId)?.name || 'Artikel'
              : 'Weitere Artikel'}
          </span>
        </div>
      )}

      {/* Post grid */}
      {loading ? (
        <div className="pt-6">
          <PostCardSkeletonList count={4} />
        </div>
      ) : (
        <div className="grid gap-4 px-4 pt-2">
          {restPosts.map((post, i) => (
            <PostCard
              key={post.id}
              post={post}
              variant={i === 0 ? 'featured' : 'default'}
              className="animate-fade-up"
            />
          ))}
        </div>
      )}

      {/* Loading more */}
      {loadingMore && (
        <div className="flex justify-center py-6">
          <RefreshCw size={20} className="animate-spin" style={{ color: 'var(--gold)' }} />
        </div>
      )}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-4" />

      {/* No more posts */}
      {!hasMore && posts.length > 0 && (
        <div className="text-center py-8">
          <div className="gold-line mx-auto mb-3" />
          <p
            className="text-sm italic font-display"
            style={{ color: 'var(--text-muted)', fontFamily: 'Cormorant Garamond, serif' }}
          >
            Das war alles. Wie der Fluss, der ins Meer mündet.
          </p>
        </div>
      )}
    </div>
  )
}
