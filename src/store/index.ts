import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Post, Category, AppUser, Theme, Toast } from '../types'
import { getSession, getProfile, onAuthChange, getLocalBookmarkIds, getBookmarks } from '../services/supabase'

// ────────────────────────────────────────────────────────────
// App Store (Zustand)
// ────────────────────────────────────────────────────────────

interface AppStore {
  // Theme
  theme: Theme
  setTheme: (t: Theme) => void
  toggleTheme: () => void

  // Auth
  userId: string | null
  user: AppUser | null
  authLoading: boolean
  setUserId: (id: string | null) => void
  setUser: (u: AppUser | null) => void
  initAuth: () => Promise<() => void>

  // Posts
  posts: Post[]
  setPosts: (posts: Post[]) => void
  addPosts: (posts: Post[]) => void

  // Categories
  categories: Category[]
  setCategories: (cats: Category[]) => void
  activeCategoryId: number | null
  setActiveCategoryId: (id: number | null) => void

  // Bookmarks
  bookmarkIds: number[]
  bookmarksLoaded: boolean
  setBookmarkIds: (ids: number[]) => void
  addBookmarkId: (id: number) => void
  removeBookmarkId: (id: number) => void
  loadBookmarks: () => Promise<void>
  isBookmarked: (postId: number) => boolean

  // Toasts
  toasts: Toast[]
  addToast: (message: string, type?: Toast['type']) => void
  removeToast: (id: string) => void

  // Consent
  consentGiven: boolean | null
  setConsentGiven: (v: boolean) => void
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // ── Theme ──
      theme: 'dark',
      setTheme: (t) => {
        set({ theme: t })
        const html = document.documentElement
        if (t === 'dark') html.classList.add('dark')
        else html.classList.remove('dark')
        localStorage.setItem('fiume-theme', t)
      },
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark'
        get().setTheme(next)
      },

      // ── Auth ──
      userId: null,
      user: null,
      authLoading: true,
      setUserId: (id) => set({ userId: id }),
      setUser: (u) => set({ user: u }),

      initAuth: async () => {
        const session = await getSession()
        if (session?.user) {
          set({ userId: session.user.id, authLoading: false })
          const profile = await getProfile(session.user.id)
          set({ user: profile })
          get().loadBookmarks()
        } else {
          set({ authLoading: false })
          // Load local bookmarks for unauthenticated
          const localIds = getLocalBookmarkIds()
          set({ bookmarkIds: localIds, bookmarksLoaded: true })
        }

        const unsub = onAuthChange(async (uid) => {
          set({ userId: uid })
          if (uid) {
            const profile = await getProfile(uid)
            set({ user: profile })
            get().loadBookmarks()
          } else {
            set({ user: null, bookmarkIds: getLocalBookmarkIds(), bookmarksLoaded: true })
          }
        })
        return unsub
      },

      // ── Posts ──
      posts: [],
      setPosts: (posts) => set({ posts }),
      addPosts: (posts) =>
        set((s) => ({
          posts: [...s.posts, ...posts.filter((p) => !s.posts.some((e) => e.id === p.id))],
        })),

      // ── Categories ──
      categories: [],
      setCategories: (cats) => set({ categories: cats }),
      activeCategoryId: null,
      setActiveCategoryId: (id) => set({ activeCategoryId: id }),

      // ── Bookmarks ──
      bookmarkIds: [],
      bookmarksLoaded: false,
      setBookmarkIds: (ids) => set({ bookmarkIds: ids, bookmarksLoaded: true }),
      addBookmarkId: (id) =>
        set((s) => ({ bookmarkIds: s.bookmarkIds.includes(id) ? s.bookmarkIds : [...s.bookmarkIds, id] })),
      removeBookmarkId: (id) =>
        set((s) => ({ bookmarkIds: s.bookmarkIds.filter((b) => b !== id) })),
      loadBookmarks: async () => {
        const { userId } = get()
        if (!userId) return
        const ids = await getBookmarks(userId)
        set({ bookmarkIds: ids, bookmarksLoaded: true })
      },
      isBookmarked: (postId) => get().bookmarkIds.includes(postId),

      // ── Toasts ──
      toasts: [],
      addToast: (message, type = 'info') => {
        const id = Date.now().toString()
        set((s) => ({ toasts: [...s.toasts, { id, message, type }] }))
        setTimeout(() => get().removeToast(id), 3500)
      },
      removeToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      // ── Consent ──
      consentGiven: null,
      setConsentGiven: (v) => set({ consentGiven: v }),
    }),
    {
      name: 'fiume-app-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        theme: s.theme,
        consentGiven: s.consentGiven,
        // Don't persist auth/posts/categories – refresh on mount
      }),
    }
  )
)
