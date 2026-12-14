import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  findSavedOpportunity,
  isOpportunitySaved,
  normalizeSavedHref,
  parseSavedOpportunities,
  removeSavedOpportunity,
  SAVED_MAX_ITEMS,
  serializeSavedOpportunities,
  toggleSavedOpportunity,
  toSavedOpportunity,
} from './saved.ts'

describe('saved opportunities', () => {
  it('normalizes href paths with a trailing slash', () => {
    assert.equal(normalizeSavedHref('/jobs/acme-role'), '/jobs/acme-role/')
    assert.equal(normalizeSavedHref('https://futurefinder.blog/scholarships/foo'), '/scholarships/foo/')
  })

  it('parses valid saved items and drops bad entries', () => {
    const items = parseSavedOpportunities(JSON.stringify([
      { href: '/jobs/one', title: 'One', savedAt: '2026-01-01T00:00:00.000Z' },
      { href: '', title: 'Bad' },
      { href: '/jobs/one/', title: 'Duplicate', savedAt: '2026-01-02T00:00:00.000Z' },
      { title: 'Missing href', savedAt: '2026-01-01T00:00:00.000Z' },
    ]))
    assert.equal(items.length, 1)
    assert.equal(items[0]?.href, '/jobs/one/')
    assert.equal(items[0]?.title, 'One')
  })

  it('toggles save and unsave for the same listing', () => {
    const first = toggleSavedOpportunity([], {
      href: '/jobs/role',
      title: 'Role',
      category: 'jobs',
      savedAt: '2026-03-01T12:00:00.000Z',
    })
    assert.equal(first.saved, true)
    assert.equal(first.items.length, 1)
    assert.equal(isOpportunitySaved(first.items, '/jobs/role/'), true)

    const second = toggleSavedOpportunity(first.items, {
      href: '/jobs/role/',
      title: 'Role',
    })
    assert.equal(second.saved, false)
    assert.equal(second.items.length, 0)
  })

  it('keeps newest saves first and caps the list', () => {
    let items: ReturnType<typeof toggleSavedOpportunity>['items'] = []
    for (let i = 0; i < SAVED_MAX_ITEMS + 5; i += 1) {
      items = toggleSavedOpportunity(items, {
        href: `/jobs/role-${i}`,
        title: `Role ${i}`,
        savedAt: `2026-01-01T00:00:${String(i).padStart(2, '0')}.000Z`,
      }).items
    }
    assert.equal(items.length, SAVED_MAX_ITEMS)
    assert.equal(items[0]?.href, `/jobs/role-${SAVED_MAX_ITEMS + 4}/`)
    assert.ok(findSavedOpportunity(items, `/jobs/role-${SAVED_MAX_ITEMS + 4}`))
    assert.equal(findSavedOpportunity(items, '/jobs/role-0'), undefined)
  })

  it('removes a single saved listing', () => {
    const seeded = [
      toSavedOpportunity({ href: '/a/', title: 'A', savedAt: '2026-01-01T00:00:00.000Z' })!,
      toSavedOpportunity({ href: '/b/', title: 'B', savedAt: '2026-01-02T00:00:00.000Z' })!,
    ]
    const next = removeSavedOpportunity(seeded, '/a')
    assert.deepEqual(next.map(item => item.href), ['/b/'])
  })

  it('round-trips through serialize and parse', () => {
    const original = [
      toSavedOpportunity({
        href: '/scholarships/grant',
        title: 'Grant',
        category: 'scholarships',
        location: 'Ghana',
        savedAt: '2026-05-01T00:00:00.000Z',
      })!,
    ]
    const roundTrip = parseSavedOpportunities(serializeSavedOpportunities(original))
    assert.deepEqual(roundTrip, original)
  })
})
