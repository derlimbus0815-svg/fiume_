// ────────────────────────────────────────────────────────────
// WordPress REST API Types
// ────────────────────────────────────────────────────────────

export interface WPRendered {
  rendered: string
  protected?: boolean
}

export interface WPAuthor {
  id: number
  name: string
  url: string
  description: string
  link: string
  slug: string
  avatar_urls: {
    24: string
    48: string
    96: string
  }
}

export interface WPCategory {
  id: number
  count: number
  description: string
  link: string
  name: string
  slug: string
  taxonomy: string
  parent: number
}

export interface WPFeaturedMedia {
  id: number
  source_url: string
  alt_text: string
  media_details: {
    width: number
    height: number
    sizes: {
      thumbnail?: { source_url: string; width: number; height: number }
      medium?: { source_url: string; width: number; height: number }
      medium_large?: { source_url: string; width: number; height: number }
      large?: { source_url: string; width: number; height: number }
      full?: { source_url: string; width: number; height: number }
    }
  }
}

export interface WPPost {
  id: number
  date: string
  date_gmt: string
  modified: string
  slug: string
  status: string
  type: string
  link: string
  title: WPRendered
  content: WPRendered
  excerpt: WPRendered
  author: number
  featured_media: number
  categories: number[]
  tags: number[]
  _embedded?: {
    author?: WPAuthor[]
    'wp:featuredmedia'?: WPFeaturedMedia[]
    'wp:term'?: WPCategory[][]
  }
}

export interface WPPage {
  id: number
  slug: string
  title: WPRendered
  content: WPRendered
  status: string
}

// ────────────────────────────────────────────────────────────
// Processed / UI-friendly types
// ────────────────────────────────────────────────────────────

export interface Post {
  id: number
  slug: string
  title: string
  excerpt: string
  content: string
  date: string
  dateFormatted: string
  author: Author
  categories: number[]
  categoryNames: string[]
  imageUrl: string | null
  imageThumbnailUrl: string | null
  link: string
}

export interface Author {
  id: number
  name: string
  avatarUrl: string | null
  link: string
  bio: string
}

export interface Category {
  id: number
  name: string
  slug: string
  count: number
  parentId: number
}

// ────────────────────────────────────────────────────────────
// Supabase / App Types
// ────────────────────────────────────────────────────────────

export interface AppUser {
  id: string
  email: string
  name: string
  bio: string
  created_at: string
}

export interface Comment {
  id: string
  post_id: number
  user_id: string
  text: string
  created_at: string
  approved: boolean
  user?: Pick<AppUser, 'name'>
}

export interface Bookmark {
  id: string
  user_id: string
  post_id: number
  created_at: string
}

// ────────────────────────────────────────────────────────────
// App State
// ────────────────────────────────────────────────────────────

export type Theme = 'dark' | 'light'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

export interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export interface PaginatedState<T> {
  data: T[]
  loading: boolean
  error: string | null
  hasMore: boolean
  page: number
}
