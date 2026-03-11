import type { WPPost, WPCategory, WPPage, WPAuthor, Post, Author, Category } from '../types'

const BASE = import.meta.env.VITE_WP_API_BASE || 'https://fiume-magazin.com/wp-json/wp/v2'

// ────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/gi, (m) => {
    const map: Record<string, string> = {
      '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
      '&#039;': "'", '&nbsp;': ' ', '&hellip;': '…', '&mdash;': '—', '&ndash;': '–',
    }
    return map[m] ?? m
  }).trim()
}

function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateStr))
}

function getBestImage(post: WPPost, size: 'thumbnail' | 'medium' | 'large' | 'full' = 'large'): string | null {
  const media = post._embedded?.['wp:featuredmedia']?.[0]
  if (!media) return null
  const sizes = media.media_details?.sizes
  if (sizes) {
    return (
      sizes[size]?.source_url ||
      sizes.large?.source_url ||
      sizes.medium_large?.source_url ||
      sizes.medium?.source_url ||
      media.source_url
    )
  }
  return media.source_url || null
}

function mapAuthor(wpAuthor: WPAuthor): Author {
  return {
    id: wpAuthor.id,
    name: wpAuthor.name,
    avatarUrl: wpAuthor.avatar_urls?.[96] || wpAuthor.avatar_urls?.[48] || null,
    link: wpAuthor.link,
    bio: stripHtml(wpAuthor.description || ''),
  }
}

function mapPost(wp: WPPost): Post {
  const author = wp._embedded?.author?.[0]
  const allTerms = wp._embedded?.['wp:term'] || []
  const categoryTerms = allTerms.flat().filter((t: any) => t.taxonomy === 'category')

  return {
    id: wp.id,
    slug: wp.slug,
    title: stripHtml(wp.title?.rendered || ''),
    excerpt: stripHtml(wp.excerpt?.rendered || ''),
    content: wp.content?.rendered || '',
    date: wp.date,
    dateFormatted: formatDate(wp.date),
    author: author ? mapAuthor(author) : { id: 0, name: 'Fiume', avatarUrl: null, link: '#', bio: '' },
    categories: wp.categories || [],
    categoryNames: categoryTerms.map((t: any) => t.name),
    imageUrl: getBestImage(wp, 'large'),
    imageThumbnailUrl: getBestImage(wp, 'medium'),
    link: wp.link,
  }
}

// ────────────────────────────────────────────────────────────
// Generic fetcher with error handling + local cache
// ────────────────────────────────────────────────────────────

async function fetchApi<T>(url: string, cacheKey?: string, cacheTtl = 1000 * 60 * 15): Promise<T> {
  // Try localStorage cache first (offline-first)
  if (cacheKey) {
    try {
      const cached = localStorage.getItem(`fiume_cache_${cacheKey}`)
      if (cached) {
        const { data, ts } = JSON.parse(cached)
        if (Date.now() - ts < cacheTtl) return data as T
      }
    } catch {}
  }

  const res = await fetch(url, {
    headers: { 'Accept': 'application/json' },
  })

  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`)

  const data: T = await res.json()

  if (cacheKey) {
    try {
      localStorage.setItem(`fiume_cache_${cacheKey}`, JSON.stringify({ data, ts: Date.now() }))
    } catch {}
  }

  return data
}

// ────────────────────────────────────────────────────────────
// API Functions
// ────────────────────────────────────────────────────────────

export async function fetchPosts(page = 1, perPage = 12, categoryId?: number): Promise<{ posts: Post[]; total: number; totalPages: number }> {
  let url = `${BASE}/posts?_embed&per_page=${perPage}&page=${page}&orderby=date&order=desc`
  if (categoryId) url += `&categories=${categoryId}`

  const cacheKey = `posts_p${page}_pp${perPage}_c${categoryId || 0}`

  const res = await fetch(url)
  if (!res.ok) {
    // Try cache on error
    try {
      const cached = localStorage.getItem(`fiume_cache_${cacheKey}`)
      if (cached) {
        const { data } = JSON.parse(cached)
        return data
      }
    } catch {}
    throw new Error(`Posts fetch failed: ${res.status}`)
  }

  const total = parseInt(res.headers.get('X-WP-Total') || '0', 10)
  const totalPages = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10)
  const raw: WPPost[] = await res.json()
  const posts = raw.map(mapPost)

  const result = { posts, total, totalPages }
  try {
    localStorage.setItem(`fiume_cache_${cacheKey}`, JSON.stringify({ data: result, ts: Date.now() }))
  } catch {}

  return result
}

export async function fetchPost(slug: string): Promise<Post> {
  const url = `${BASE}/posts?_embed&slug=${slug}`
  const raw = await fetchApi<WPPost[]>(url, `post_${slug}`, 1000 * 60 * 30)
  if (!raw.length) throw new Error('Artikel nicht gefunden')
  return mapPost(raw[0])
}

export async function fetchCategories(): Promise<Category[]> {
  const url = `${BASE}/categories?per_page=100&hide_empty=true`
  const raw = await fetchApi<WPCategory[]>(url, 'categories', 1000 * 60 * 60)
  return raw.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    count: c.count,
    parentId: c.parent,
  })).filter(c => c.name !== 'Uncategorized' && c.name !== 'Allgemein')
}

export async function fetchPages(): Promise<WPPage[]> {
  const url = `${BASE}/pages?per_page=20&status=publish`
  return fetchApi<WPPage[]>(url, 'pages', 1000 * 60 * 60 * 24)
}

export async function fetchPage(slug: string): Promise<WPPage | null> {
  const url = `${BASE}/pages?slug=${slug}`
  const pages = await fetchApi<WPPage[]>(url, `page_${slug}`, 1000 * 60 * 60)
  return pages[0] || null
}

export async function searchPosts(query: string): Promise<Post[]> {
  if (!query.trim()) return []
  const url = `${BASE}/posts?_embed&search=${encodeURIComponent(query)}&per_page=20&orderby=relevance`
  const raw = await fetchApi<WPPost[]>(url)
  return raw.map(mapPost)
}

export async function fetchAuthor(id: number): Promise<Author> {
  const url = `${BASE}/users/${id}`
  const raw = await fetchApi<WPAuthor>(url, `author_${id}`, 1000 * 60 * 60)
  return mapAuthor(raw)
}
