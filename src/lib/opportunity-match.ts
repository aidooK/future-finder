import { classifyLocation, type LocationFilter } from './listing-filters.ts'
import { getDeadlineStatus, type DeadlineInput } from './opportunity.ts'

export type MatchStage = 'student' | 'graduate' | 'professional'
export type MatchFocus = 'jobs' | 'scholarships' | 'study-abroad' | 'entrepreneurship' | 'any'
export type MatchLocation = Exclude<LocationFilter, 'all'> | 'any'

export type MatchAnswers = {
  stage: MatchStage
  focus: MatchFocus
  location: MatchLocation
}

export type MatchCandidate = DeadlineInput & {
  slug: string
  title: string
  category: string
  date?: string
  location?: string
  tags?: string[] | string
  excerpt?: string
  type?: string
  featured?: boolean
}

export type ScoredMatch = {
  item: MatchCandidate
  score: number
  reasons: string[]
}

const STAGE_CATEGORY_BIAS: Record<MatchStage, Partial<Record<string, number>>> = {
  student: { scholarships: 3, 'study-abroad': 2, jobs: 1, entrepreneurship: 1 },
  graduate: { jobs: 3, scholarships: 2, 'study-abroad': 2, entrepreneurship: 1 },
  professional: { jobs: 3, entrepreneurship: 3, scholarships: 1, 'study-abroad': 1 },
}

function tagText(tags?: string[] | string): string {
  if (Array.isArray(tags)) return tags.join(' ').toLowerCase()
  return (tags || '').toLowerCase()
}

export function scoreOpportunityMatch(item: MatchCandidate, answers: MatchAnswers, now: Date): ScoredMatch | null {
  if (item.category === 'growth-mindset') return null
  const status = getDeadlineStatus(item, now)
  if (status.state === 'closed') return null

  let score = 0
  const reasons: string[] = []

  if (answers.focus !== 'any') {
    if (item.category !== answers.focus) return null
    score += 8
    reasons.push(`Matches your ${answers.focus.replace('-', ' ')} focus`)
  } else {
    score += STAGE_CATEGORY_BIAS[answers.stage][item.category] || 0
  }

  if (answers.location !== 'any') {
    const classified = classifyLocation(item.location)
    const locationOk = answers.location === 'africa'
      ? classified === 'ghana' || classified === 'africa'
      : classified === answers.location
    if (!locationOk && item.location) return null
    if (locationOk) {
      score += 5
      reasons.push(`Fits ${answers.location === 'africa' ? 'Africa' : answers.location} location`)
    }
  }

  const haystack = `${item.title} ${item.excerpt || ''} ${tagText(item.tags)} ${item.type || ''}`.toLowerCase()
  if (answers.stage === 'student' && /intern|national service|undergraduate|student|entry/i.test(haystack)) {
    score += 2
    reasons.push('Friendly to students / early career')
  }
  if (answers.stage === 'graduate' && /graduate|entry|junior|fellowship|scholarship/i.test(haystack)) {
    score += 2
  }
  if (answers.stage === 'professional' && /senior|founder|entrepreneur|manager|fellow/i.test(haystack)) {
    score += 2
  }

  if (status.state === 'closing-soon') {
    score += 1
    reasons.push('Closing soon')
  }
  if (item.featured) score += 1

  if (score <= 0) return null
  return { item, score, reasons: reasons.slice(0, 3) }
}

export function matchOpportunities(
  items: readonly MatchCandidate[],
  answers: MatchAnswers,
  now: Date,
  limit = 5,
): ScoredMatch[] {
  return items
    .map(item => scoreOpportunityMatch(item, answers, now))
    .filter((entry): entry is ScoredMatch => Boolean(entry))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return (b.item.date || '').localeCompare(a.item.date || '')
    })
    .slice(0, limit)
}
