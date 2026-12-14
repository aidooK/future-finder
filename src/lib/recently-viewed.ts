import {
  normalizeSavedHref,
  type SavedOpportunity,
} from './saved.ts'

export const RECENT_STORAGE_KEY = 'ff_recently_viewed_v1'
export const RECENT_CHANGE_EVENT = 'ff-recent-change'
export const RECENT_MAX_ITEMS = 8

export type RecentOpportunity = Omit<SavedOpportunity, 'savedAt'> & {
  viewedAt: string
}

export function isRecentOpportunity(value: unknown): value is RecentOpportunity {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return typeof item.href === 'string'
    && item.href.trim().length > 0
    && typeof item.title === 'string'
    && item.title.trim().length > 0
    && typeof item.viewedAt === 'string'
}

export function parseRecentlyViewed(raw: string | null | undefined): RecentOpportunity[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const seen = new Set<string>()
    const items: RecentOpportunity[] = []
    for (const entry of parsed) {
      if (!isRecentOpportunity(entry)) continue
      const href = normalizeSavedHref(entry.href)
      if (!href || seen.has(href)) continue
      seen.add(href)
      items.push({
        ...entry,
        href,
        title: entry.title.trim(),
        viewedAt: entry.viewedAt,
      })
      if (items.length >= RECENT_MAX_ITEMS) break
    }
    return items
  } catch {
    return []
  }
}

export function serializeRecentlyViewed(items: RecentOpportunity[]): string {
  return JSON.stringify(items.slice(0, RECENT_MAX_ITEMS))
}

export function toRecentOpportunity(input: {
  href: string
  title: string
  category?: string
  organization?: string
  location?: string
  typeLabel?: string
  deadline?: string
  image?: string
  thumbnail?: string
  poster?: string
  thumbnailType?: string
  thumbnailPosition?: string
  imageAlt?: string
  viewedAt?: string
}): RecentOpportunity | null {
  const href = normalizeSavedHref(input.href)
  const title = input.title.trim()
  if (!href || !title) return null
  return {
    href,
    title,
    category: input.category?.trim() || undefined,
    organization: input.organization?.trim() || undefined,
    location: input.location?.trim() || undefined,
    typeLabel: input.typeLabel?.trim() || undefined,
    deadline: input.deadline?.trim() || undefined,
    image: input.image?.trim() || undefined,
    thumbnail: input.thumbnail?.trim() || undefined,
    poster: input.poster?.trim() || undefined,
    thumbnailType: input.thumbnailType?.trim() || undefined,
    thumbnailPosition: input.thumbnailPosition?.trim() || undefined,
    imageAlt: input.imageAlt?.trim() || undefined,
    viewedAt: input.viewedAt || new Date().toISOString(),
  }
}

export function pushRecentlyViewed(
  items: RecentOpportunity[],
  input: Parameters<typeof toRecentOpportunity>[0],
): RecentOpportunity[] {
  const next = toRecentOpportunity(input)
  if (!next) return items
  return [next, ...items.filter(item => item.href !== next.href)].slice(0, RECENT_MAX_ITEMS)
}

export function readRecentlyViewed(): RecentOpportunity[] {
  if (typeof window === 'undefined') return []
  try {
    return parseRecentlyViewed(window.localStorage.getItem(RECENT_STORAGE_KEY))
  } catch {
    return []
  }
}

export function writeRecentlyViewed(items: RecentOpportunity[]): RecentOpportunity[] {
  const next = items.slice(0, RECENT_MAX_ITEMS)
  if (typeof window === 'undefined') return next
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, serializeRecentlyViewed(next))
    window.dispatchEvent(new CustomEvent(RECENT_CHANGE_EVENT))
  } catch {
    // ignore quota / private mode
  }
  return next
}

export function trackRecentlyViewed(input: Parameters<typeof toRecentOpportunity>[0]): RecentOpportunity[] {
  return writeRecentlyViewed(pushRecentlyViewed(readRecentlyViewed(), input))
}
