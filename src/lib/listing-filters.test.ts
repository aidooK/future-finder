import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  classifyLocation,
  countActiveListingFilters,
  filterListings,
  matchesDeadlineFilter,
  matchesListingQuery,
  matchesLocationFilter,
  queryTokens,
  scoreListingQuery,
} from './listing-filters.ts'

const noon = (isoDay: string) => new Date(`${isoDay}T12:00:00Z`)

describe('listing filters', () => {
  it('classifies Ghana, Africa, remote, and international locations', () => {
    assert.equal(classifyLocation('Accra, Ghana'), 'ghana')
    assert.equal(classifyLocation('Nairobi, Kenya'), 'africa')
    assert.equal(classifyLocation('Remote — Africa'), 'remote')
    assert.equal(classifyLocation('London, United Kingdom'), 'international')
    assert.equal(classifyLocation(''), 'all')
  })

  it('treats Ghana as matching an Africa location filter', () => {
    assert.equal(matchesLocationFilter({ location: 'Kumasi, Ghana' }, 'africa'), true)
    assert.equal(matchesLocationFilter({ location: 'Berlin, Germany' }, 'africa'), false)
    assert.equal(matchesLocationFilter({ location: 'Fully remote' }, 'remote'), true)
  })

  it('filters by deadline window', () => {
    const now = noon('2026-10-24')
    assert.equal(matchesDeadlineFilter({ deadline: '2026-10-28' }, now, 'closing-soon'), true)
    assert.equal(matchesDeadlineFilter({ deadline: '2026-11-30' }, now, 'closing-soon'), false)
    assert.equal(matchesDeadlineFilter({ deadline: '2026-11-30' }, now, 'open'), true)
    assert.equal(matchesDeadlineFilter({ deadline: '2026-09-01' }, now, 'closed'), true)
    assert.equal(matchesDeadlineFilter({ deadline: 'Rolling basis' }, now, 'open'), true)
  })

  it('searches title, location, organization, and eligibility with multi-token queries', () => {
    const item = {
      title: 'Graduate Analyst',
      location: 'Accra',
      organization: 'Stanbic Bank',
      eligibility: ['Final year students'],
    }
    assert.equal(matchesListingQuery(item, 'stanbic'), true)
    assert.equal(matchesListingQuery(item, 'final year'), true)
    assert.equal(matchesListingQuery(item, 'stanbic accra'), true)
    assert.equal(matchesListingQuery(item, 'stanbic nairobi'), false)
    assert.deepEqual(queryTokens('Stanbic, Accra'), ['stanbic', 'accra'])
    assert.ok(scoreListingQuery(item, 'stanbic') > scoreListingQuery({ ...item, organization: undefined }, 'stanbic'))
  })

  it('applies combined filters and counts active ones', () => {
    const now = noon('2026-10-24')
    const items = [
      { title: 'Role A', slug: 'a', location: 'Accra, Ghana', deadline: '2026-10-28', opportunityType: 'Job' },
      { title: 'Role B', slug: 'b', location: 'Nairobi, Kenya', deadline: '2026-11-30', opportunityType: 'Internship' },
      { title: 'Role C', slug: 'c', location: 'Remote', deadline: '2026-09-01', opportunityType: 'Job' },
    ]
    const filtered = filterListings(items, now, {
      location: 'ghana',
      deadline: 'closing-soon',
      jobType: 'Job',
    })
    assert.deepEqual(filtered.map(item => item.slug), ['a'])
    assert.equal(countActiveListingFilters({
      query: 'analyst',
      jobType: 'Job',
      deadline: 'open',
      location: 'ghana',
    }), 4)
    assert.equal(countActiveListingFilters({ deadline: 'all', location: 'all' }), 0)
  })
})
