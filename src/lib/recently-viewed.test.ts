import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseRecentlyViewed, pushRecentlyViewed, RECENT_MAX_ITEMS } from './recently-viewed.ts'
import { relatedCategories } from './related-categories.ts'

describe('recently viewed', () => {
  it('keeps newest views first and dedupes by href', () => {
    let items = pushRecentlyViewed([], {
      href: '/jobs/one',
      title: 'One',
      viewedAt: '2026-01-01T00:00:00.000Z',
    })
    items = pushRecentlyViewed(items, {
      href: '/jobs/two',
      title: 'Two',
      viewedAt: '2026-01-02T00:00:00.000Z',
    })
    items = pushRecentlyViewed(items, {
      href: '/jobs/one/',
      title: 'One again',
      viewedAt: '2026-01-03T00:00:00.000Z',
    })
    assert.deepEqual(items.map(item => item.href), ['/jobs/one/', '/jobs/two/'])
    assert.equal(items[0]?.title, 'One again')
  })

  it('caps the recent list', () => {
    let items = [] as ReturnType<typeof pushRecentlyViewed>
    for (let i = 0; i < RECENT_MAX_ITEMS + 3; i += 1) {
      items = pushRecentlyViewed(items, {
        href: `/jobs/role-${i}`,
        title: `Role ${i}`,
      })
    }
    assert.equal(items.length, RECENT_MAX_ITEMS)
    assert.equal(items[0]?.href, `/jobs/role-${RECENT_MAX_ITEMS + 2}/`)
  })

  it('parses valid recent items only', () => {
    const items = parseRecentlyViewed(JSON.stringify([
      { href: '/a', title: 'A', viewedAt: '2026-01-01T00:00:00.000Z' },
      { href: '', title: 'Bad' },
    ]))
    assert.equal(items.length, 1)
    assert.equal(items[0]?.href, '/a/')
  })
})

describe('related categories', () => {
  it('suggests nearby boards for a category', () => {
    const related = relatedCategories('jobs')
    assert.ok(related.length >= 2)
    assert.ok(related.every(item => item.slug !== 'jobs'))
    assert.ok(related.some(item => item.href === '/scholarships/'))
  })
})
