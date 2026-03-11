import { useEffect, Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store'
import { BottomNav } from './components/ui/BottomNav'
import { ToastContainer } from './components/ui/Toast'
import { ConsentBanner } from './components/ui/ConsentBanner'
import { LoadingSpinner } from './components/ui/LoadingSpinner'

// Lazy-load pages for code splitting
const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })))
const Article = lazy(() => import('./pages/Article').then((m) => ({ default: m.Article })))
const Categories = lazy(() => import('./pages/Categories').then((m) => ({ default: m.Categories })))
const Search = lazy(() => import('./pages/Search').then((m) => ({ default: m.Search })))
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })))
const Auth = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Auth })))
const Bookmarks = lazy(() => import('./pages/Bookmarks').then((m) => ({ default: m.Bookmarks })))
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })))

export function App() {
  const initAuth = useStore((s) => s.initAuth)
  const theme = useStore((s) => s.theme)

  // Init auth on mount
  useEffect(() => {
    let unsub: (() => void) | undefined
    initAuth().then((fn) => { unsub = fn })
    return () => unsub?.()
  }, [initAuth])

  // Apply theme class to <html>
  useEffect(() => {
    const html = document.documentElement
    if (theme === 'dark') {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }
  }, [theme])

  return (
    <BrowserRouter>
      {/* Main app shell */}
      <div
        className="flex flex-col min-h-dvh"
        style={{ background: 'var(--bg)' }}
      >
        {/* Page content */}
        <main className="flex-1 overflow-hidden">
          <Suspense fallback={<LoadingSpinner fullscreen label="Lädt…" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/artikel/:slug" element={<Article />} />
              <Route path="/rubriken" element={<Categories />} />
              <Route path="/suche" element={<Search />} />
              <Route path="/profil" element={<Profile />} />
              <Route path="/anmelden" element={<Auth />} />
              <Route path="/bookmarks" element={<Bookmarks />} />
              <Route path="/impressum" element={<LegalPage />} />
              <Route path="/datenschutz" element={<LegalPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        {/* Bottom Navigation */}
        <BottomNav />

        {/* Global Toasts */}
        <ToastContainer />

        {/* GDPR Consent Banner */}
        <ConsentBanner />
      </div>
    </BrowserRouter>
  )
}
