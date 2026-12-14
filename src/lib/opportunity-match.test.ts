import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { matchOpportunities, scoreOpportunityMatch } from './opportunity-match.ts'
import { selectDigestPreview } from './opportunity.ts'
import { checklistForCategory } from './application-checklist.ts'
import { successStories } from './success-stories.ts'

const noon = (isoDay: string) => new Date(`${isoDay}T12:00:00Z`)

describe('opportunity matcher', () => {
  const pool = [
    { slug: 'job-gh', title: 'Junior Analyst', category: 'jobs', location: 'Accra, Ghana', deadline: '2026-11-30', date: '2026-10-20', tags: ['graduate', 'entry'] },
    { slug: 'sch-uk', title: 'UK Scholarship', category: 'scholarships', location: 'United Kingdom', deadline: '2026-10-28', date: '2026-10-18', featured: true },
    { slug: 'closed', title: 'Closed Role', category: 'jobs', location: 'Accra, Ghana', deadline: '2026-09-01', date: '2026-08-01' },
    { slug: 'guide', title: 'Essay Tips', category: 'growth-mindset', date: '2026-10-01' },
  ]

  it('returns open focus matches and skips closed or growth posts', () => {
    const matches = matchOpportunities(pool, {
      stage: 'graduate',
      focus: 'jobs',
      location: 'ghana',
    }, noon('2026-10-24'), 5)
    assert.deepEqual(matches.map(match => match.item.slug), ['job-gh'])
  })

  it('prefers scholarships for students when focus is open', () => {
    const scored = scoreOpportunityMatch(pool[1]!, {
      stage: 'student',
      focus: 'any',
      location: 'international',
    }, noon('2026-10-24'))
    assert.ok(scored)
    assert.ok((scored?.score || 0) >= 5)
  })
})

describe('digest preview', () => {
  it('prefers featured open listings and skips closed ones', () => {
    const selected = selectDigestPreview([
      { slug: 'a', category: 'jobs', deadline: '2026-11-30', date: '2026-10-01', featured: false, title: 'A' },
      { slug: 'b', category: 'scholarships', deadline: '2026-11-20', date: '2026-09-01', featured: true, title: 'B' },
      { slug: 'c', category: 'jobs', deadline: '2026-09-01', date: '2026-10-20', featured: true, title: 'C' },
      { slug: 'd', category: 'growth-mindset', date: '2026-10-22', featured: true, title: 'D' },
    ], noon('2026-10-24'), 3).map(item => item.slug)
    assert.deepEqual(selected, ['b', 'a'])
  })
})

describe('application checklist and stories', () => {
  it('returns category-specific checklist items', () => {
    const jobs = checklistForCategory('jobs').map(item => item.id)
    assert.equal(jobs.includes('cv'), true)
    assert.equal(jobs.includes('deadline'), true)
    assert.equal(checklistForCategory('scholarships').some(item => item.id === 'essay'), true)
  })

  it('filters success stories by focus', () => {
    const scholarships = successStories.filter(story => story.focus === 'scholarship')
    assert.ok(scholarships.length >= 1)
    assert.ok(scholarships.every(story => story.focus === 'scholarship'))
  })
})
