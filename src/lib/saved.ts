export const SAVED_STORAGE_KEY = 'ff_saved_opportunities_v1'
export const SAVED_CHANGE_EVENT = 'ff-saved-change'
export const SAVED_MAX_ITEMS = 50

export type SavedOpportunity = {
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
  savedAt: string
}

export function normalizeSavedHref(href: string): string {
  const trimmed = href.trim()
  if (!trimmed) return ''
  try {
    const url = trimmed.startsWith('http') ? new URL(trimmed) : new URL(trimmed, 'https://futurefinder.blog')
    let path = url.pathname
    if (!path.endsWith('/')) path += '/'
    return path
  } catch {
    const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
    return withSlash.endsWith('/') ? withSlash : `${withSlash}/`
  }
}

export function isSavedOpportunity(value: unknown): value is SavedOpportunity {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return typeof item.href === 'string'
    && item.href.trim().length > 0
    && typeof item.title === 'string'
    && item.title.trim().length > 0
    && typeof item.savedAt === 'string'
}

export function parseSavedOpportunities(raw: string | null | undefined): SavedOpportunity[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const seen = new Set<string>()
    const items: SavedOpportunity[] = []
    for (const entry of parsed) {
      if (!isSavedOpportunity(entry)) continue
      const href = normalizeSavedHref(entry.href)
      if (!href || seen.has(href)) continue
      seen.add(href)
      items.push({
        ...entry,
        href,
        title: entry.title.trim(),
        category: entry.category?.trim() || undefined,
        organization: entry.organization?.trim() || undefined,
        location: entry.location?.trim() || undefined,
        typeLabel: entry.typeLabel?.trim() || undefined,
        deadline: entry.deadline?.trim() || undefined,
        image: entry.image?.trim() || undefined,
        thumbnail: entry.thumbnail?.trim() || undefined,
        poster: entry.poster?.trim() || undefined,
        thumbnailType: entry.thumbnailType?.trim() || undefined,
        thumbnailPosition: entry.thumbnailPosition?.trim() || undefined,
        imageAlt: entry.imageAlt?.trim() || undefined,
        savedAt: entry.savedAt,
      })
      if (items.length >= SAVED_MAX_ITEMS) break
    }
    return items
  } catch {
    return []
  }
}

export function serializeSavedOpportunities(items: SavedOpportunity[]): string {
  return JSON.stringify(items.slice(0, SAVED_MAX_ITEMS))
}

export function findSavedOpportunity(items: SavedOpportunity[], href: string): SavedOpportunity | undefined {
  const key = normalizeSavedHref(href)
  return items.find(item => item.href === key)
}

export function isOpportunitySaved(items: SavedOpportunity[], href: string): boolean {
  return Boolean(findSavedOpportunity(items, href))
}

export function toSavedOpportunity(input: {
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
  savedAt?: string
}): SavedOpportunity | null {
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
    savedAt: input.savedAt || new Date().toISOString(),
  }
}

export function toggleSavedOpportunity(
  items: SavedOpportunity[],
  input: Parameters<typeof toSavedOpportunity>[0],
): { items: SavedOpportunity[]; saved: boolean } {
  const nextItem = toSavedOpportunity(input)
  if (!nextItem) return { items, saved: false }

  if (isOpportunitySaved(items, nextItem.href)) {
    return {
      items: items.filter(item => item.href !== nextItem.href),
      saved: false,
    }
  }

  return {
    items: [nextItem, ...items.filter(item => item.href !== nextItem.href)].slice(0, SAVED_MAX_ITEMS),
    saved: true,
  }
}

export function removeSavedOpportunity(items: SavedOpportunity[], href: string): SavedOpportunity[] {
  const key = normalizeSavedHref(href)
  return items.filter(item => item.href !== key)
}

export function readSavedOpportunities(): SavedOpportunity[] {
  if (typeof window === 'undefined') return []
  try {
    return parseSavedOpportunities(window.localStorage.getItem(SAVED_STORAGE_KEY))
  } catch {
    return []
  }
}

export function writeSavedOpportunities(items: SavedOpportunity[]): SavedOpportunity[] {
  const next = items.slice(0, SAVED_MAX_ITEMS)
  if (typeof window === 'undefined') return next
  try {
    window.localStorage.setItem(SAVED_STORAGE_KEY, serializeSavedOpportunities(next))
    window.dispatchEvent(new CustomEvent(SAVED_CHANGE_EVENT))
  } catch {
    // Quota or private mode — keep in-memory state only.
  }
  return next
}
