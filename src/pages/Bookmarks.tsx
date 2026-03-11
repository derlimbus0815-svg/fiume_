import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bookmark, ArrowLeft } from 'lucide-react'
import { fetchPosts } from '../services/api'
import { useStore } from '../store'
import { PostCard } from '../components/PostCard'
import { PostCardSkeletonList } from '../components/ui/LoadingSpinner'
import type { Post } from '../types'

export function Bookmarks() {
  const navigate = useNavigate()
  const bookmarkIds = useStore((s) => s.bookmarkIds)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (bookmarkIds.length === 0) {
      setPosts([])
      return
    }

    setLoading(true)
    // Fetch posts and filter by bookmarked IDs
    // WP API supports ?include= param for specific IDs
    const url = `${import.meta.env.VITE_WP_API_BASE || 'https://fiume-magazin.com/wp-json/wp/v2'}/posts?_embed&include=${bookmarkIds.join(',')}&per_page=100`

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        // We need to map raw WP data – reuse fetchPosts approach via direct fetch
        // Import the mapping function indirectly via fetchPosts
        const mapped = data.map((wp: any) => ({
          id: wp.id,
          slug: wp.slug,
          title: wp.title?.rendered?.replace(/<[^>]*>/g, '') || '',
          excerpt: wp.excerpt?.rendered?.replace(/<[^>]*>/g, '') || '',
          content: wp.content?.rendered || '',
          date: wp.date,
          dateFormatted: new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(wp.date)),
          author: {
            id: wp._embedded?.author?.[0]?.id || 0,
            name: wp._embedded?.author?.[0]?.name || 'Fiume',
            avatarUrl: wp._embedded?.author?.[0]?.avatar_urls?.[96] || null,
            link: wp._embedded?.author?.[0]?.link || '#',
            bio: '',
          },
          categories: wp.categories || [],
          categoryNames: (wp._embedded?.['wp:term'] || []).flat().filter((t: any) => t.taxonomy === 'category').map((t: any) => t.name),
          imageUrl: wp._embedded?.['wp:featuredmedia']?.[0]?.source_url || null,
          imageThumbnailUrl: wp._embedded?.['wp:featuredmedia']?.[0]?.media_details?.sizes?.medium?.source_url || wp._embedded?.['wp:featuredmedia']?.[0]?.source_url || null,
          link: wp.link,
        })) as Post[]
        // Sort by bookmark order (most recently bookmarked first)
        const sorted = [...mapped].sort((a, b) => bookmarkIds.indexOf(a.id) - bookmarkIds.indexOf(b.id)).reverse()
        setPosts(sorted)
      })
      .catch(() => {
        // Fallback: try getting from already-loaded posts in store
        setPosts([])
      })
      .finally(() => setLoading(false))
  }, [bookmarkIds])

  return (
    <div className="page-container" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-30 px-4 pb-4"
        style={{
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)',
          paddingTop: 'calc(var(--safe-top) + 1rem)',
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-xl font-semibold"
              style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
            >
              Gespeichert
            </h1>
            <p
              className="text-xs mt-0.5"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              {bookmarkIds.length} {bookmarkIds.length === 1 ? 'Artikel' : 'Artikel'}
            </p>
          </div>
        </div>
      </header>

      {/* Empty state */}
      {!loading && bookmarkIds.length === 0 && (
        <div className="flex flex-col items-center justify-center px-8 text-center" style={{ minHeight: '60vh' }}>
          <Bookmark
            size={48}
            className="mb-4"
            style={{ color: 'var(--border-light)', strokeWidth: 1 }}
          />
          <h2
            className="text-xl font-semibold mb-3"
            style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
          >
            Noch nichts gespeichert
          </h2>
          <p
            className="text-sm mb-6 leading-relaxed max-w-xs"
            style={{ color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}
          >
            Tippe auf das Lesezeichen-Symbol bei einem Artikel, um ihn hier zu speichern.
          </p>
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Artikel entdecken
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && <PostCardSkeletonList count={3} />}

      {/* Post list */}
      {!loading && posts.length > 0 && (
        <div className="grid gap-4 px-4 pt-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} variant="default" />
          ))}
        </div>
      )}

      {/* Cannot load message (bookmarks exist but fetch failed) */}
      {!loading && bookmarkIds.length > 0 && posts.length === 0 && (
        <div className="flex flex-col items-center justify-center px-6 text-center" style={{ minHeight: '40vh' }}>
          <p
            className="text-sm mb-4"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            Artikel konnten nicht geladen werden. Prüfe deine Verbindung.
          </p>
          <button onClick={() => window.location.reload()} className="btn-secondary">
            Erneut versuchen
          </button>
        </div>
      )}
    </div>
  )
}
