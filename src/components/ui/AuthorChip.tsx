import type { Author } from '../../types'

interface AuthorChipProps {
  author: Author
  date?: string
  size?: 'sm' | 'md'
  className?: string
}

export function AuthorChip({ author, date, size = 'sm', className = '' }: AuthorChipProps) {
  const avatarSize = size === 'sm' ? 24 : 32
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm'

  return (
    <div
      className={`flex items-center gap-2 ${className}`}
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      {/* Avatar */}
      {author.avatarUrl ? (
        <img
          src={author.avatarUrl}
          alt={author.name}
          width={avatarSize}
          height={avatarSize}
          className="rounded-full object-cover flex-shrink-0"
          style={{
            width: avatarSize,
            height: avatarSize,
            border: '1px solid var(--border)',
          }}
          loading="lazy"
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = 'none'
          }}
        />
      ) : (
        <span
          className="rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
          style={{
            width: avatarSize,
            height: avatarSize,
            background: 'var(--bg-elevated)',
            color: 'var(--gold)',
            border: '1px solid var(--border)',
            fontSize: '0.625rem',
          }}
        >
          {author.name.charAt(0).toUpperCase()}
        </span>
      )}

      {/* Name + Date */}
      <div className="flex flex-col leading-tight min-w-0">
        <span
          className={`${textSize} font-medium truncate`}
          style={{ color: 'var(--text-secondary)' }}
        >
          {author.name}
        </span>
        {date && (
          <span
            className="text-[11px] leading-tight"
            style={{ color: 'var(--text-muted)' }}
          >
            {date}
          </span>
        )}
      </div>
    </div>
  )
}
