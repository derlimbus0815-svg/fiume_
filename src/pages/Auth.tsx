import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Mail, Lock, User } from 'lucide-react'
import { signIn, signUp, resetPassword } from '../services/supabase'
import { useStore } from '../store'

type Mode = 'login' | 'register' | 'reset'

export function Auth() {
  const navigate = useNavigate()
  const addToast = useStore((s) => s.addToast)

  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (mode === 'login') {
        await signIn(email, password)
        addToast('Willkommen zurück!', 'success')
        navigate('/')
      } else if (mode === 'register') {
        if (!name.trim()) {
          addToast('Bitte gib deinen Namen ein.', 'error')
          return
        }
        await signUp(email, password, name)
        addToast('Konto erstellt! Bitte bestätige deine E-Mail.', 'success')
        setMode('login')
      } else if (mode === 'reset') {
        await resetPassword(email)
        setResetSent(true)
        addToast('Reset-E-Mail gesendet!', 'success')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten'
      addToast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  const titles = {
    login: 'Anmelden',
    register: 'Konto erstellen',
    reset: 'Passwort zurücksetzen',
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--bg)', paddingTop: 'var(--safe-top)' }}
    >
      {/* Back button */}
      <div className="px-4 pt-4 pb-2">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span className="text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>Zurück</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-8 flex flex-col max-w-sm mx-auto w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <span
            className="text-4xl font-display italic"
            style={{ color: 'var(--gold)', fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
          >
            Fiume
          </span>
          <div className="gold-line mx-auto mt-2" />
        </div>

        {/* Title */}
        <h1
          className="text-2xl font-semibold mb-2"
          style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
        >
          {titles[mode]}
        </h1>
        <p
          className="text-sm mb-8"
          style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
        >
          {mode === 'login' && 'Melde dich mit deinem Konto an.'}
          {mode === 'register' && 'Erstelle ein Konto, um zu kommentieren und Artikel zu speichern.'}
          {mode === 'reset' && 'Wir senden dir einen Reset-Link.'}
        </p>

        {/* Reset success */}
        {resetSent && mode === 'reset' ? (
          <div
            className="rounded-card p-5 text-center mb-6"
            style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)' }}
          >
            <Mail size={32} className="mx-auto mb-3" style={{ color: 'var(--gold)' }} />
            <p className="text-sm" style={{ color: 'var(--text)', fontFamily: 'Inter, sans-serif' }}>
              E-Mail gesendet! Prüfe deinen Posteingang.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name (only register) */}
            {mode === 'register' && (
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type="text"
                  className="input-field"
                  placeholder="Dein Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
            )}

            {/* Email */}
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="email"
                className="input-field"
                placeholder="E-Mail-Adresse"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                inputMode="email"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>

            {/* Password (not for reset) */}
            {mode !== 'reset' && (
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Passwort"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={6}
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="btn-primary w-full mt-2"
              disabled={loading}
            >
              {loading ? 'Lädt…' : titles[mode]}
            </button>
          </form>
        )}

        {/* Mode switcher */}
        <div className="mt-6 space-y-3 text-center">
          {mode === 'login' && (
            <>
              <button
                onClick={() => setMode('reset')}
                className="text-sm block w-full"
                style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Passwort vergessen?
              </button>
              <p
                className="text-sm"
                style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
              >
                Noch kein Konto?{' '}
                <button
                  onClick={() => setMode('register')}
                  style={{ color: 'var(--gold)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                >
                  Registrieren
                </button>
              </p>
            </>
          )}
          {(mode === 'register' || mode === 'reset') && (
            <p
              className="text-sm"
              style={{ color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            >
              Bereits registriert?{' '}
              <button
                onClick={() => { setMode('login'); setResetSent(false) }}
                style={{ color: 'var(--gold)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              >
                Anmelden
              </button>
            </p>
          )}
        </div>

        {/* Supabase not configured notice */}
        {!import.meta.env.VITE_SUPABASE_URL && (
          <div
            className="mt-6 rounded-chip px-4 py-3 text-xs text-center"
            style={{
              background: 'rgba(212,175,55,0.08)',
              border: '1px solid rgba(212,175,55,0.2)',
              color: 'var(--text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Supabase ist noch nicht konfiguriert.{' '}
            <Link to="/" style={{ color: 'var(--gold)' }}>Zurück zur App</Link>
          </div>
        )}
      </div>
    </div>
  )
}
