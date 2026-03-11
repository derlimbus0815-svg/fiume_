import { Shield } from 'lucide-react'
import { useStore } from '../../store'

export function ConsentBanner() {
  const consentGiven = useStore((s) => s.consentGiven)
  const setConsentGiven = useStore((s) => s.setConsentGiven)

  if (consentGiven !== null) return null

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[90] p-4"
      style={{
        paddingBottom: 'calc(var(--nav-height) + var(--safe-bottom) + 1rem)',
        background: 'linear-gradient(to top, var(--bg) 60%, transparent)',
      }}
    >
      <div
        className="max-w-lg mx-auto rounded-card p-5 shadow-card-hover"
        style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-light)',
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <Shield size={18} style={{ color: 'var(--gold)', flexShrink: 0 }} />
          <h3
            className="text-base font-semibold"
            style={{ color: 'var(--text)', fontFamily: 'Libre Baskerville, serif' }}
          >
            Datenschutz & Cookies
          </h3>
        </div>

        {/* Text */}
        <p
          className="text-sm mb-4 leading-relaxed"
          style={{ color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}
        >
          Fiume nutzt essentielle Cookies für den Betrieb der App. Mit „Akzeptieren" stimmst du
          auch optionalen Analyse-Cookies zu. Du kannst deine Einwilligung jederzeit widerrufen.
        </p>

        {/* Buttons */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={() => setConsentGiven(true)}
            className="btn-primary flex-1"
          >
            Alle akzeptieren
          </button>
          <button
            onClick={() => setConsentGiven(false)}
            className="btn-secondary flex-1"
          >
            Nur Essentielle
          </button>
        </div>

        {/* Links */}
        <div
          className="flex gap-4 mt-3 justify-center"
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          <a
            href="/impressum"
            className="text-xs underline"
            style={{ color: 'var(--text-muted)' }}
          >
            Impressum
          </a>
          <a
            href="/datenschutz"
            className="text-xs underline"
            style={{ color: 'var(--text-muted)' }}
          >
            Datenschutzerklärung
          </a>
        </div>
      </div>
    </div>
  )
}
