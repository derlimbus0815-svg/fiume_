import { NavLink, useLocation } from 'react-router-dom'
import { Home, Grid3X3, Search, User, Bookmark } from 'lucide-react'
import { useStore } from '../../store'

interface NavItem {
  path: string
  label: string
  icon: React.ReactNode
  activeIcon?: React.ReactNode
}

export function BottomNav() {
  const location = useLocation()
  const userId = useStore((s) => s.userId)

  const navItems: NavItem[] = [
    {
      path: '/',
      label: 'Home',
      icon: <Home size={22} strokeWidth={1.75} />,
    },
    {
      path: '/rubriken',
      label: 'Rubriken',
      icon: <Grid3X3 size={22} strokeWidth={1.75} />,
    },
    {
      path: '/suche',
      label: 'Suche',
      icon: <Search size={22} strokeWidth={1.75} />,
    },
    {
      path: '/bookmarks',
      label: 'Gespeichert',
      icon: <Bookmark size={22} strokeWidth={1.75} />,
    },
    {
      path: userId ? '/profil' : '/anmelden',
      label: userId ? 'Profil' : 'Anmelden',
      icon: <User size={22} strokeWidth={1.75} />,
    },
  ]

  return (
    <nav
      className="bottom-nav fixed bottom-0 left-0 right-0 z-50 flex items-start justify-around"
      style={{
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {navItems.map((item) => {
        const isActive =
          item.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.path)

        return (
          <NavLink
            key={item.path}
            to={item.path}
            className="flex flex-col items-center justify-center gap-1 py-2 px-3 min-w-[52px] relative transition-all duration-200"
            style={{ minHeight: '52px' }}
          >
            {/* Active indicator dot */}
            {isActive && (
              <span
                className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                style={{ background: 'var(--gold)' }}
              />
            )}

            {/* Icon */}
            <span
              style={{
                color: isActive ? 'var(--gold)' : 'var(--text-muted)',
                transition: 'color 0.2s, transform 0.2s',
                transform: isActive ? 'scale(1.1)' : 'scale(1)',
              }}
            >
              {item.icon}
            </span>

            {/* Label */}
            <span
              className="text-[10px] leading-none font-medium tracking-wide"
              style={{
                color: isActive ? 'var(--gold)' : 'var(--text-muted)',
                transition: 'color 0.2s',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {item.label}
            </span>
          </NavLink>
        )
      })}
    </nav>
  )
}
