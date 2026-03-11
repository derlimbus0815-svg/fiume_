import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useStore } from '../../store'
import { addBookmark, removeBookmark } from '../../services/supabase'

interface BookmarkButtonProps {
  postId: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function BookmarkButton({ postId, size = 'md', className = '' }: BookmarkButtonProps) {
  const [animating, setAnimating] = useState(false)
  const userId = useStore((s) => s.userId)
  const isBookmarked = useStore((s) => s.isBookmarked(postId))
  const addBookmarkId = useStore((s) => s.addBookmarkId)
  const removeBookmarkId = useStore((s) => s.removeBookmarkId)
  const addToast = useStore((s) => s.addToast)

  const iconSize = size === 'sm' ? 16 : size === 'md' ? 20 : 24
  const btnSize = size === 'sm' ? 32 : size === 'md' ? 40 : 48

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    setAnimating(true)
    setTimeout(() => setAnimating(false), 400)

    const uid = userId || 'local'

    if (isBookmarked) {
      removeBookmarkId(postId)
      try {
        await removeBookmark(uid, postId)
        addToast('Lesezeichen entfernt', 'info')
      } catch {
        // Revert on error
        addBookmarkId(postId)
        addToast('Fehler beim Entfernen', 'error')
      }
    } else {
      addBookmarkId(postId)
      try {
        await addBookmark(uid, postId)
        addToast('Gespeichert!', 'success')
      } catch {
        removeBookmarkId(postId)
        addToast('Fehler beim Speichern', 'error')
      }
    }
  }

  return (
    <button
      onClick={handleToggle}
      aria-label={isBookmarked ? 'Lesezeichen entfernen' : 'Speichern'}
      className={`flex items-center justify-center rounded-full transition-all duration-200 ${className}`}
      style={{
        width: btnSize,
        height: btnSize,
        background: isBookmarked ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.08)',
        border: isBookmarked ? '1px solid rgba(212,175,55,0.4)' : '1px solid var(--border)',
        color: isBookmarked ? 'var(--gold)' : 'var(--text-muted)',
        transform: animating ? 'scale(1.3)' : 'scale(1)',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {isBookmarked ? (
        <BookmarkCheck size={iconSize} strokeWidth={2} fill="currentColor" />
      ) : (
        <Bookmark size={iconSize} strokeWidth={1.75} />
      )}
    </button>
  )
}
