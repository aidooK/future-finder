import { getDeadlineStatus, type DeadlineInput } from './opportunity.ts'

export type DeadlineFilter = 'all' | 'open' | 'closing-soon' | 'closed'
export type LocationFilter = 'all' | 'ghana' | 'africa' | 'international' | 'remote'

export type ListingFilterItem = DeadlineInput & {
  title: string
  slug?: string
  location?: string
  organization?: string
  eligibility?: string[] | string
  opportunityType?: string
  tags?: string[] | string
  category?: string
}

const GHANA = /\bghana\b|\baccra\b|\bkumasi\b|\btema\b|\btakoradi\b|\btamale\b|\bcape coast\b|\bashanti\b|\bgreater accra\b/i
const REMOTE = /\bremote\b|\bwork from home\b|\bwfh\b|\bfully remote\b|\bhybrid remote\b|\banywhere\b/i
const AFRICA = /\bafrica\b|\bafrican\b|\bnigeria\b|\bkenya\b|\bsouth africa\b|\buganda\b|\brwanda\b|\btanzania\b|\bethiopia\b|\begypt\b|\bmorocco\b|\bsenegal\b|\bcote d.?ivoire\b|\bivory coast\b|\bcameroon\b|\bzambia\b|\bzimbabwe\b|\bghana\b|\baccra\b/i
const INTERNATIONAL = /\binternational\b|\bglobal\b|\beurope\b|\bunited states\b|\busa\b|\buk\b|\bunited kingdom\b|\bcanada\b|\baustralia\b|\bgermany\b|\bfrance\b|\bnetherlands\b|\bchina\b|\bjapan\b|\bindia\b|\bmiddle east\b/i

export function classifyLocation(location?: string | null): LocationFilter {
  const text = (location || '').trim()
  if (!text) return 'all'
  if (REMOTE.test(text)) return 'remote'
  if (GHANA.test(text) && !/\boutside ghana\b|\binternational\b/i.test(text)) return 'ghana'
  if (AFRICA.test(text)) return 'africa'
  if (INTERNATIONAL.test(text)) return 'international'
  // Unclassified place names outside known African list → international
  return 'international'
}

export function matchesDeadlineFilter(item: DeadlineInput, now: Date, filter: DeadlineFilter): boolean {
  if (filter === 'all') return true
  const state = getDeadlineStatus(item, now).state
  if (filter === 'open') return state === 'open' || state === 'closing-soon'
  return state === filter
}

export function matchesLocationFilter(item: { location?: string }, filter: LocationFilter): boolean {
  if (filter === 'all') return true
  const classified = classifyLocation(item.location)
  if (filter === 'africa') return classified === 'ghana' || classified === 'africa'
  return classified === filter
}

export function listingSearchText(item: ListingFilterItem): string {
  const eligibility = Array.isArray(item.eligibility)
    ? item.eligibility.join(' ')
    : item.eligibility || ''
  const tags = Array.isArray(item.tags) ? item.tags.join(' ') : item.tags || ''
  return [
    item.title,
    item.location,
    item.organization,
    eligibility,
    tags,
    item.opportunityType,
    item.category,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

export function queryTokens(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/[\s,/|]+/)
    .map(token => token.trim())
    .filter(token => token.length > 1)
}

/** Every token must appear somewhere in the searchable fields. */
export function matchesListingQuery(item: ListingFilterItem, query: string): boolean {
  const tokens = queryTokens(query)
  if (tokens.length === 0) return true
  const haystack = listingSearchText(item)
  return tokens.every(token => haystack.includes(token))
}

/**
 * Higher is better. Prefers title/org hits over location/eligibility/tags
 * so progressive search can rank while typing.
 */
export function scoreListingQuery(item: ListingFilterItem, query: string): number {
  const tokens = queryTokens(query)
  if (tokens.length === 0) return 0

  const title = (item.title || '').toLowerCase()
  const organization = (item.organization || '').toLowerCase()
  const location = (item.location || '').toLowerCase()
  const eligibility = (Array.isArray(item.eligibility) ? item.eligibility.join(' ') : item.eligibility || '').toLowerCase()
  const tags = (Array.isArray(item.tags) ? item.tags.join(' ') : item.tags || '').toLowerCase()
  const type = (item.opportunityType || '').toLowerCase()

  let score = 0
  for (const token of tokens) {
    if (title.includes(token)) score += title.startsWith(token) ? 8 : 5
    if (organization.includes(token)) score += 4
    if (location.includes(token)) score += 3
    if (type.includes(token)) score += 2
    if (eligibility.includes(token)) score += 2
    if (tags.includes(token)) score += 1
  }
  return score
}

export function countActiveListingFilters(input: {
  query?: string
  jobType?: string
  deadline?: DeadlineFilter
  location?: LocationFilter
}): number {
  let count = 0
  if (input.query?.trim()) count += 1
  if (input.jobType) count += 1
  if (input.deadline && input.deadline !== 'all') count += 1
  if (input.location && input.location !== 'all') count += 1
  return count
}

export function filterListings<T extends ListingFilterItem>(
  items: readonly T[],
  now: Date,
  filters: {
    query?: string
    jobType?: string
    deadline?: DeadlineFilter
    location?: LocationFilter
  },
): T[] {
  const query = filters.query || ''
  const matched = items.filter(item => {
    if (filters.jobType && item.opportunityType !== filters.jobType) return false
    if (!matchesListingQuery(item, query)) return false
    if (!matchesDeadlineFilter(item, now, filters.deadline || 'all')) return false
    if (!matchesLocationFilter(item, filters.location || 'all')) return false
    return true
  })

  if (!queryTokens(query).length) return matched

  return matched
    .slice()
    .sort((a, b) => scoreListingQuery(b, query) - scoreListingQuery(a, query))
}
