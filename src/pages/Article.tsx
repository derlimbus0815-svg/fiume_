import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Share2, ExternalLink } from 'lucide-react'
import { fetchPost } from '../services/api'
import { getComments, addComment } from '../services/supabase'
import { useStore } from '../store'
import { AuthorChip } from '../components/ui/AuthorChip'
import { BookmarkButton } from '../components/ui/BookmarkButton'
import { ArticleSkeleton } from '../components/ui/LoadingSpinner'
import type { Post, Comment } from '../types'

export function Article() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const userId = useStore((s) => s.userId)
  const addToast = useStore((s) => s.addToast)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setError(null)

    fetchPost(slug)
      .then((p) => {
        setPost(p)
        // Scroll to top
        window.scrollTo(0, 0)
        // Load comments
        getComments(p.id).then(setComments).catch(() => {})
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Artikel nicht gefunden')
      })
      .finally(() => setLoading(false))
  }, [slug])

  const handleShare = async () => {
    if (!post) return
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        addToast('Link kopiert!', 'success')
      }
    } catch {}
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || !userId || !post) return
    setSubmitting(true)
    try {
      await addComment(post.id, userId, commentText)
      setCommentText('')
      addToast('Kommentar eingereicht! Er wird nach Prüfung veröffentlicht.', 'success')
    } catch {
      addToast('Fehler beim Einreichen', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <ArticleSkeleton />

  if (error || !post) {
    return (
      <div className="page-container flex flex-col items-center justify-center min-h-screen px-4 text-center">
        <p className="text-2xl mb-2 font-display italic" style={{ color: 'var(--gold)', fontFamily: 'Cormorant Garamond, serif' }}>
          404
        </p>
        <p className="mb-6" style={{ color: 'var(--text-muted)' }}>
          {error || 'Artikel nicht gefunden'}
        </p>
        <button onClick={() => navigate('/')} className="btn-secondary">
          Zur Startseite
        </button>
      </div>
    )
  }

  return (
    <article className="page-container" style={{ background: 'var(--bg)' }}>
      {/* Sticky header */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between px-4 py-3"
        style={{
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)',
          paddingTop: 'calc(var(--safe-top) + 0.75rem)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 transition-opacity active:opacity-60"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)' }}
        >
          <ArrowLeft size={20} strokeWidth={1.75} />
          <span
            className="text-sm font-medium"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Zurück
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="flex items-center justify-center rounded-full transition-all"
            style={{
              width: 36,
              height: 36,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <Share2 size={16} strokeWidth={1.75} />
          </button>
          <BookmarkButton postId={post.id} size="sm" />
        </div>
      </header>

      {/* Hero image */}
      {post.imageUrl && (
        <div className="relative overflow-hidden" style={{ maxHeight: 340 }}>
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full object-cover"
            style={{ maxHeight: 340 }}
            loading="eager"
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-24"
            style={{ background: 'linear-gradient(to top, var(--bg), transparent)' }}
          />
        </div>
      )}

      {/* Article content */}
      <div className="px-4 max-w-2xl mx-auto">
        {/* Categories */}
        {post.categoryNames.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5 mb-3">
            {post.categoryNames.map((cat) => (
              <span
                key={cat}
                className="text-[11px] uppercase tracking-widest font-semibold px-2 py-1 rounded-chip"
                style={{
                  color: 'var(--gold)',
                  background: 'rgba(212,175,55,0.1)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {cat}
              </span>
            ))}
          </div>
        )}

        {/* Gold line */}
        <div className="gold-line mb-4" />

        {/* Title */}
        <h1
          className="mb-4 leading-tight"
          style={{
            fontSize: 'clamp(1.5rem, 5vw, 2.5rem)',
            color: 'var(--text)',
            fontFamily: 'Libre Baskerville, serif',
            letterSpacing: '-0.01em',
          }}
        >
          {post.title}
        </h1>

        {/* Author chip */}
        <div
          className="flex items-center justify-between py-4 mb-2"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <AuthorChip author={post.author} date={post.dateFormatted} size="md" />
          <a
            href={post.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            Original
            <ExternalLink size={12} />
          </a>
        </div>

        {/* Article body */}
        <div
          className="article-content mt-6"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Bottom bookmark CTA */}
        <div
          className="flex items-center justify-between py-6 mt-6"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div>
            <p
              className="text-sm font-medium"
              style={{ color: 'var(--text)', fontFamily: 'Inter, sans-serif' }}
            >
              Hat dir dieser Artikel gefallen?
            </p>
            <p
              className="text-xs"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              Speichere ihn für später.
            </p>
          </div>
          <BookmarkButton postId={post.id} size="lg" />
        </div>

        {/* Comments */}
        <section className="mt-2 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="gold-line" />
            <h2
              className="text-lg font-semibold"
              style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
            >
              Kommentare
            </h2>
          </div>

          {/* Existing comments */}
          {comments.length > 0 ? (
            <div className="space-y-4 mb-6">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-card p-4"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: 'var(--gold)', fontFamily: 'Inter, sans-serif' }}
                    >
                      {c.user?.name || 'Leser:in'}
                    </span>
                    <span
                      className="text-xs"
                      style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
                    >
                      {new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' }).format(new Date(c.created_at))}
                    </span>
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}
                  >
                    {c.text}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p
              className="text-sm mb-6 italic"
              style={{ color: 'var(--text-muted)', fontFamily: 'Cormorant Garamond, serif' }}
            >
              Noch keine Kommentare. Sei die erste Stimme.
            </p>
          )}

          {/* Comment form */}
          {userId ? (
            <form onSubmit={handleComment} className="space-y-3">
              <textarea
                className="input-field"
                rows={4}
                placeholder="Dein Kommentar…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={1000}
                style={{ resize: 'none' }}
              />
              <button
                type="submit"
                disabled={!commentText.trim() || submitting}
                className="btn-primary w-full"
              >
                {submitting ? 'Wird eingereicht…' : 'Kommentar einreichen'}
              </button>
              <p
                className="text-xs text-center"
                style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
              >
                Kommentare werden vor der Veröffentlichung geprüft.
              </p>
            </form>
          ) : (
            <div
              className="rounded-card p-5 text-center"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <p
                className="text-sm mb-3"
                style={{ color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}
              >
                Melde dich an, um zu kommentieren.
              </p>
              <Link to="/anmelden" className="btn-primary inline-flex">
                Anmelden
              </Link>
            </div>
          )}
        </section>
      </div>
    </article>
  )
}
