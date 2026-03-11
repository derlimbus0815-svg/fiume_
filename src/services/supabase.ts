import { createClient } from '@supabase/supabase-js'
import type { AppUser, Comment, Bookmark } from '../types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// Guard: if no Supabase config, gracefully degrade
const hasSupabase = !!supabaseUrl && !!supabaseAnonKey

export const supabase = hasSupabase
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

// ────────────────────────────────────────────────────────────
// Auth
// ────────────────────────────────────────────────────────────

export async function signUp(email: string, password: string, name: string) {
  if (!supabase) throw new Error('Supabase nicht konfiguriert')

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  })
  if (error) throw error

  // Create profile row
  if (data.user) {
    await supabase.from('users').upsert({
      id: data.user.id,
      email,
      name,
      bio: '',
    })
  }

  return data
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('Supabase nicht konfiguriert')
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function resetPassword(email: string) {
  if (!supabase) throw new Error('Supabase nicht konfiguriert')
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

export async function getSession() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session
}

export function onAuthChange(cb: (userId: string | null) => void) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    cb(session?.user?.id ?? null)
  })
  return () => data.subscription.unsubscribe()
}

// ────────────────────────────────────────────────────────────
// User Profile
// ────────────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<AppUser | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return null
  return data as AppUser
}

export async function updateProfile(userId: string, updates: Partial<Pick<AppUser, 'name' | 'bio'>>) {
  if (!supabase) throw new Error('Supabase nicht konfiguriert')
  const { error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
  if (error) throw error
}

// ────────────────────────────────────────────────────────────
// Bookmarks
// ────────────────────────────────────────────────────────────

export async function getBookmarks(userId: string): Promise<number[]> {
  if (!supabase) {
    // Fallback to localStorage
    try {
      const local = localStorage.getItem('fiume_bookmarks_local')
      return local ? JSON.parse(local) : []
    } catch { return [] }
  }

  const { data, error } = await supabase
    .from('bookmarks')
    .select('post_id')
    .eq('user_id', userId)
  if (error) return []
  return (data as Pick<Bookmark, 'post_id'>[]).map((b) => b.post_id)
}

export async function addBookmark(userId: string, postId: number): Promise<void> {
  if (!supabase) {
    const local = getLocalBookmarks()
    if (!local.includes(postId)) {
      localStorage.setItem('fiume_bookmarks_local', JSON.stringify([...local, postId]))
    }
    return
  }
  const { error } = await supabase
    .from('bookmarks')
    .insert({ user_id: userId, post_id: postId })
  if (error && error.code !== '23505') throw error // ignore duplicate
}

export async function removeBookmark(userId: string, postId: number): Promise<void> {
  if (!supabase) {
    const local = getLocalBookmarks().filter((id) => id !== postId)
    localStorage.setItem('fiume_bookmarks_local', JSON.stringify(local))
    return
  }
  const { error } = await supabase
    .from('bookmarks')
    .delete()
    .eq('user_id', userId)
    .eq('post_id', postId)
  if (error) throw error
}

function getLocalBookmarks(): number[] {
  try {
    const local = localStorage.getItem('fiume_bookmarks_local')
    return local ? JSON.parse(local) : []
  } catch { return [] }
}

export function getLocalBookmarkIds(): number[] {
  return getLocalBookmarks()
}

// ────────────────────────────────────────────────────────────
// Comments
// ────────────────────────────────────────────────────────────

export async function getComments(postId: number): Promise<Comment[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('comments')
    .select('*, user:users(name)')
    .eq('post_id', postId)
    .eq('approved', true)
    .order('created_at', { ascending: true })
  if (error) return []
  return data as Comment[]
}

export async function addComment(postId: number, userId: string, text: string): Promise<void> {
  if (!supabase) throw new Error('Supabase nicht konfiguriert')
  const { error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: userId, text, approved: false })
  if (error) throw error
}
