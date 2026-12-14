import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { HERO_SLIDES, pickHeroFallback } from './hero-images.ts'

describe('hero fallback images', () => {
  it('references existing hero image assets in public/', () => {
    assert.ok(HERO_SLIDES.length > 0)
    for (const slide of HERO_SLIDES) {
      assert.match(slide.src, /^\/hero-\d+\.jpg$/)
      const file = path.join(process.cwd(), 'public', slide.src.slice(1))
      assert.equal(fs.existsSync(file), true, `Missing hero asset ${slide.src}`)
    }
  })

  it('picks a deterministic hero slide for any card key and covers multiple slides', () => {
    const first = pickHeroFallback('/jobs/example-role/')
    assert.equal(pickHeroFallback('/jobs/example-role/').src, first.src)
    assert.equal(pickHeroFallback('   ').src, HERO_SLIDES[0].src)

    const chosen = new Set(
      [
        '/jobs/role-1/',
        '/jobs/role-2/',
        '/scholarships/chevening/',
        '/study-abroad/daad/',
        '/entrepreneurship/anzisha/',
        '/growth-mindset/guide/',
        '/jobs/engineer/',
        '/jobs/analyst/',
        '/scholarships/mastercard/',
        '/jobs/nurse/',
        '/jobs/intern/',
        '/study-abroad/erasmus/',
      ].map(key => pickHeroFallback(key).src),
    )
    assert.ok(chosen.size >= 3)
  })
})
