import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogOut, Edit2, Check, X, Settings, Instagram, Twitter, Youtube } from 'lucide-react'
import { signOut, updateProfile } from '../services/supabase'
import { useStore } from '../store'
import { ThemeToggle } from '../components/ui/ThemeToggle'

export function Profile() {
  const navigate = useNavigate()
  const userId = useStore((s) => s.userId)
  const user = useStore((s) => s.user)
  const setUser = useStore((s) => s.setUser)
  const addToast = useStore((s) => s.addToast)
  const bookmarkIds = useStore((s) => s.bookmarkIds)

  const [editMode, setEditMode] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [saving, setSaving] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
    addToast('Abgemeldet', 'info')
  }

  const handleSave = async () => {
    if (!userId) return
    setSaving(true)
    try {
      await updateProfile(userId, { name, bio })
      setUser({ ...user!, name, bio })
      setEditMode(false)
      addToast('Profil gespeichert', 'success')
    } catch {
      addToast('Fehler beim Speichern', 'error')
    } finally {
      setSaving(false)
    }
  }

  // Not logged in
  if (!userId) {
    return (
      <div
        className="page-container flex flex-col items-center justify-center min-h-screen px-6 text-center"
        style={{ background: 'var(--bg)' }}
      >
        <span
          className="text-5xl font-display italic mb-4"
          style={{ color: 'var(--gold)', fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
        >
          Fiume
        </span>
        <div className="gold-line mx-auto mb-6" />
        <h1
          className="text-2xl font-semibold mb-3"
          style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
        >
          Dein Leseprofil
        </h1>
        <p
          className="text-sm mb-8 max-w-xs leading-relaxed"
          style={{ color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}
        >
          Melde dich an, um Artikel zu speichern, zu kommentieren und dein Profil zu verwalten.
        </p>
        <Link to="/anmelden" className="btn-primary mb-3 w-full max-w-xs">
          Anmelden oder registrieren
        </Link>
        <div className="mt-6 flex items-center gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}>
            Design:
          </span>
          <ThemeToggle />
        </div>
      </div>
    )
  }

  return (
    <div className="page-container" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="px-4 pb-4"
        style={{ paddingTop: 'calc(var(--safe-top) + 1rem)' }}
      >
        <div className="flex items-center justify-between mb-6">
          <h1
            className="text-xl font-semibold"
            style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
          >
            Profil
          </h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setEditMode(!editMode)}
              className="flex items-center justify-center rounded-full"
              style={{
                width: 40,
                height: 40,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {editMode ? <X size={16} /> : <Edit2 size={16} />}
            </button>
          </div>
        </div>

        {/* Avatar + Info */}
        <div className="flex items-center gap-4 mb-6">
          <div
            className="flex items-center justify-center rounded-full flex-shrink-0 text-xl font-bold"
            style={{
              width: 64,
              height: 64,
              background: 'var(--bg-elevated)',
              border: '2px solid var(--gold)',
              color: 'var(--gold)',
              fontFamily: 'Libre Baskerville, serif',
            }}
          >
            {(user?.name || user?.email || 'F').charAt(0).toUpperCase()}
          </div>

          <div className="flex-1 min-w-0">
            {editMode ? (
              <input
                type="text"
                className="input-field text-sm py-2 mb-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dein Name"
              />
            ) : (
              <p
                className="font-semibold text-base truncate"
                style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
              >
                {user?.name || 'Leser:in'}
              </p>
            )}
            <p
              className="text-xs truncate"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              {user?.email}
            </p>
          </div>
        </div>

        {/* Bio */}
        {editMode ? (
          <div className="space-y-3">
            <textarea
              className="input-field text-sm"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Kurze Bio über dich…"
              style={{ resize: 'none' }}
              maxLength={200}
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex-1 gap-2"
              >
                <Check size={16} />
                {saving ? 'Speichert…' : 'Speichern'}
              </button>
              <button
                onClick={() => {
                  setEditMode(false)
                  setName(user?.name || '')
                  setBio(user?.bio || '')
                }}
                className="btn-secondary"
              >
                Abbrechen
              </button>
            </div>
          </div>
        ) : (
          user?.bio && (
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}
            >
              {user.bio}
            </p>
          )
        )}
      </header>

      {/* Stats */}
      <div
        className="mx-4 rounded-card p-4 mb-4 grid grid-cols-2 gap-4"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <div className="text-center">
          <p
            className="text-2xl font-bold mb-1"
            style={{ color: 'var(--gold)', fontFamily: 'Libre Baskerville, serif' }}
          >
            {bookmarkIds.length}
          </p>
          <p
            className="text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            Gespeicherte Artikel
          </p>
        </div>
        <div className="text-center">
          <p
            className="text-2xl font-bold mb-1"
            style={{ color: 'var(--gold)', fontFamily: 'Libre Baskerville, serif' }}
          >
            ∞
          </p>
          <p
            className="text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            Lesestunden
          </p>
        </div>
      </div>

      {/* Quick Links */}
      <nav className="mx-4 mb-4 space-y-2">
        <Link
          to="/bookmarks"
          className="flex items-center gap-3 px-4 py-3 rounded-card transition-all active:scale-[0.98]"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <Settings size={18} style={{ color: 'var(--gold)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--text)', fontFamily: 'Inter, sans-serif' }}>
            Gespeicherte Artikel
          </span>
        </Link>
      </nav>

      {/* Social Links */}
      <div className="mx-4 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="gold-line" />
          <span
            className="text-xs uppercase tracking-widest"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            Fiume Magazin
          </span>
        </div>
        <div className="flex gap-3">
          {[
            { icon: <Instagram size={20} strokeWidth={1.5} />, label: 'Instagram', href: 'https://instagram.com/fiumemagazin' },
            { icon: <Twitter size={20} strokeWidth={1.5} />, label: 'X / Twitter', href: '#' },
            { icon: <Youtube size={20} strokeWidth={1.5} />, label: 'YouTube', href: '#' },
          ].map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="flex items-center justify-center rounded-full transition-all"
              style={{
                width: 44,
                height: 44,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
              }}
            >
              {s.icon}
            </a>
          ))}
        </div>
      </div>

      {/* Legal links */}
      <div className="mx-4 mb-4">
        <div className="flex gap-4">
          <Link
            to="/impressum"
            className="text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            Impressum
          </Link>
          <Link
            to="/datenschutz"
            className="text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            Datenschutz
          </Link>
          <a
            href="https://fiume-magazin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            fiume-magazin.com ↗
          </a>
        </div>
      </div>

      {/* Sign out */}
      <div className="mx-4 mt-2">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 w-full py-3 px-4 rounded-card transition-all text-sm"
          style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            color: '#f87171',
            fontFamily: 'Inter, sans-serif',
            cursor: 'pointer',
          }}
        >
          <LogOut size={16} />
          Abmelden
        </button>
      </div>
    </div>
  )
}
