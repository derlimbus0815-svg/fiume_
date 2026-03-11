import { Link } from 'react-router-dom'
import type { Post } from '../types'
import { AuthorChip } from './ui/AuthorChip'
import { BookmarkButton } from './ui/BookmarkButton'

interface PostCardProps {
  post: Post
  variant?: 'default' | 'featured' | 'compact'
  className?: string
}

export function PostCard({ post, variant = 'default', className = '' }: PostCardProps) {
  if (variant === 'compact') {
    return (
      <Link
        to={`/artikel/${post.slug}`}
        className={`flex gap-3 py-3 transition-opacity active:opacity-70 ${className}`}
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        {post.imageThumbnailUrl && (
          <img
            src={post.imageThumbnailUrl}
            alt={post.title}
            className="w-20 h-20 object-cover rounded-chip flex-shrink-0"
            loading="lazy"
          />
        )}
        <div className="flex flex-col justify-center min-w-0 flex-1 gap-1">
          {post.categoryNames[0] && (
            <span
              className="text-[11px] uppercase tracking-wider font-medium"
              style={{ color: 'var(--gold)', fontFamily: 'Inter, sans-serif' }}
            >
              {post.categoryNames[0]}
            </span>
          )}
          <h3
            className="text-sm font-semibold leading-snug line-clamp-2"
            style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
          >
            {post.title}
          </h3>
          <span
            className="text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            {post.dateFormatted}
          </span>
        </div>
        <BookmarkButton postId={post.id} size="sm" className="flex-shrink-0 self-center" />
      </Link>
    )
  }

  if (variant === 'featured') {
    return (
      <Link
        to={`/artikel/${post.slug}`}
        className={`card block relative overflow-hidden group ${className}`}
        style={{ minHeight: 280 }}
      >
        {/* Background image */}
        {post.imageUrl && (
          <div className="absolute inset-0">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-500 group-active:scale-105"
              loading="lazy"
            />
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to top, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.2) 100%)',
              }}
            />
          </div>
        )}

        {/* Content overlay */}
        <div className="relative p-5 flex flex-col justify-end h-full" style={{ minHeight: 280 }}>
          {post.categoryNames[0] && (
            <span
              className="text-[11px] uppercase tracking-widest font-semibold mb-2"
              style={{ color: 'var(--gold)', fontFamily: 'Inter, sans-serif' }}
            >
              {post.categoryNames[0]}
            </span>
          )}
          <h2
            className="text-xl font-semibold leading-snug mb-3"
            style={{ color: '#f5f5f0', fontFamily: 'Libre Baskerville, serif' }}
          >
            {post.title}
          </h2>
          <div className="flex items-center justify-between">
            <AuthorChip author={post.author} date={post.dateFormatted} />
            <BookmarkButton postId={post.id} size="sm" />
          </div>
        </div>
      </Link>
    )
  }

  // Default card
  return (
    <Link
      to={`/artikel/${post.slug}`}
      className={`card block group ${className}`}
    >
      {/* Thumbnail */}
      {post.imageUrl && (
        <div className="overflow-hidden" style={{ height: 180 }}>
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-500 group-active:scale-105"
            loading="lazy"
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        {post.categoryNames[0] && (
          <span
            className="text-[11px] uppercase tracking-widest font-semibold mb-2 block"
            style={{ color: 'var(--gold)', fontFamily: 'Inter, sans-serif' }}
          >
            {post.categoryNames[0]}
          </span>
        )}

        {/* Title */}
        <h2
          className="text-[1.0625rem] font-semibold leading-snug mb-2 line-clamp-3"
          style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
        >
          {post.title}
        </h2>

        {/* Excerpt */}
        {post.excerpt && (
          <p
            className="text-sm leading-relaxed mb-3 line-clamp-2"
            style={{ color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}
          >
            {post.excerpt}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <AuthorChip author={post.author} date={post.dateFormatted} />
          <BookmarkButton postId={post.id} size="sm" />
        </div>
      </div>
    </Link>
  )
}
