import { useEffect, useState } from 'react'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import { useStore } from '../../store'
import type { Toast as ToastType } from '../../types'

function ToastItem({ toast, onRemove }: { toast: ToastType; onRemove: () => void }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Trigger enter animation
    const t1 = setTimeout(() => setVisible(true), 10)
    // Trigger exit animation
    const t2 = setTimeout(() => setVisible(false), 3000)
    const t3 = setTimeout(onRemove, 3500)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onRemove])

  const icons = {
    success: <CheckCircle size={18} strokeWidth={2} />,
    error: <AlertCircle size={18} strokeWidth={2} />,
    info: <Info size={18} strokeWidth={2} />,
  }

  const colors = {
    success: { bg: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.3)', text: '#4ade80' },
    error: { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.3)', text: '#f87171' },
    info: { bg: 'rgba(212,175,55,0.12)', border: 'rgba(212,175,55,0.3)', text: 'var(--gold)' },
  }

  const c = colors[toast.type]

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-card shadow-card"
      style={{
        background: 'var(--bg-elevated)',
        border: `1px solid ${c.border}`,
        minWidth: 200,
        maxWidth: 320,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.95)',
        opacity: visible ? 1 : 0,
        transition: 'transform 0.3s cubic-bezier(0.32,0.72,0,1), opacity 0.3s ease',
      }}
    >
      <span style={{ color: c.text, flexShrink: 0 }}>{icons[toast.type]}</span>
      <p
        className="text-sm flex-1 leading-tight"
        style={{ color: 'var(--text)', fontFamily: 'Inter, sans-serif' }}
      >
        {toast.message}
      </p>
      <button
        onClick={onRemove}
        className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
        style={{ color: 'var(--text-muted)' }}
      >
        <X size={14} />
      </button>
    </div>
  )
}

export function ToastContainer() {
  const toasts = useStore((s) => s.toasts)
  const removeToast = useStore((s) => s.removeToast)

  if (!toasts.length) return null

  return (
    <div
      className="fixed z-[100] flex flex-col gap-2 items-center"
      style={{
        bottom: 'calc(var(--nav-height) + var(--safe-bottom) + 16px)',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
      }}
    >
      {toasts.map((toast) => (
        <div key={toast.id} style={{ pointerEvents: 'auto' }}>
          <ToastItem toast={toast} onRemove={() => removeToast(toast.id)} />
        </div>
      ))}
    </div>
  )
}
