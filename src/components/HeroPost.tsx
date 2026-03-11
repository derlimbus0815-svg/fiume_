import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import type { Post } from '../types'
import { AuthorChip } from './ui/AuthorChip'
import { BookmarkButton } from './ui/BookmarkButton'

interface HeroPostProps {
  post: Post
}

export function HeroPost({ post }: HeroPostProps) {
  const scrollDown = () => {
    window.scrollTo({ top: window.innerHeight * 0.9, behavior: 'smooth' })
  }

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ height: '100dvh', minHeight: 500, maxHeight: 900 }}
    >
      {/* Background Image */}
      {post.imageUrl ? (
        <img
          src={post.imageUrl}
          alt={post.title}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2020 100%)' }}
        />
      )}

      {/* Gradient overlays */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 75%, rgba(0,0,0,0.92) 100%)',
          ].join(', '),
        }}
      />

      {/* Top bar with logo + bookmark */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 z-10"
        style={{ paddingTop: 'calc(var(--safe-top) + 1rem)' }}
      >
        {/* Magazine title */}
        <span
          className="text-2xl font-display italic tracking-wide"
          style={{ color: '#f5f5f0', fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
        >
          Fiume
        </span>
        <BookmarkButton postId={post.id} size="sm" />
      </div>

      {/* Hero content – bottom */}
      <Link
        to={`/artikel/${post.slug}`}
        className="absolute inset-0 flex flex-col justify-end"
        style={{ textDecoration: 'none' }}
      >
        <div className="px-5 pb-24 animate-fade-up">
          {/* Category badge */}
          {post.categoryNames[0] && (
            <div className="mb-3">
              <span
                className="inline-block px-3 py-1 rounded-pill text-[11px] uppercase tracking-widest font-semibold"
                style={{
                  background: 'rgba(212,175,55,0.2)',
                  border: '1px solid rgba(212,175,55,0.5)',
                  color: 'var(--gold)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {post.categoryNames[0]}
              </span>
            </div>
          )}

          {/* Gold accent line */}
          <div className="gold-line mb-4" />

          {/* Title – large hero heading */}
          <h1
            className="mb-4 leading-tight"
            style={{
              fontSize: 'clamp(1.75rem, 6vw, 3.5rem)',
              color: '#f5f5f0',
              fontFamily: 'Libre Baskerville, serif',
              letterSpacing: '-0.01em',
              textShadow: '0 2px 20px rgba(0,0,0,0.5)',
            }}
          >
            {post.title}
          </h1>

          {/* Excerpt */}
          {post.excerpt && (
            <p
              className="mb-5 line-clamp-2 text-sm leading-relaxed"
              style={{
                color: 'rgba(245,245,240,0.75)',
                fontFamily: 'Inter, sans-serif',
                textShadow: '0 1px 8px rgba(0,0,0,0.6)',
              }}
            >
              {post.excerpt}
            </p>
          )}

          {/* Author + date */}
          <AuthorChip
            author={post.author}
            date={post.dateFormatted}
            size="md"
          />
        </div>
      </Link>

      {/* Scroll indicator */}
      <button
        onClick={scrollDown}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-60"
        aria-label="Nach unten scrollen"
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <span
          className="text-[10px] uppercase tracking-widest"
          style={{ color: '#f5f5f0', fontFamily: 'Inter, sans-serif' }}
        >
          Mehr
        </span>
        <ChevronDown
          size={20}
          style={{ color: '#f5f5f0', animation: 'bounce 2s infinite' }}
        />
      </button>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(5px); }
        }
      `}</style>
    </section>
  )
}
