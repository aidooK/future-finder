export type HeroSlide = {
  src: string
  alt: string
  objectPosition: string
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    src: '/hero-3.jpg',
    alt: 'Graduates in caps and gowns smiling together.',
    objectPosition: 'center 36%',
  },
  {
    src: '/hero-1.jpg',
    alt: 'Graduates in caps and gowns taking a photo together.',
    objectPosition: 'center 20%',
  },
  {
    src: '/hero-4.jpg',
    alt: 'Students gathered around a laptop.',
    objectPosition: 'center 20%',
  },
  {
    src: '/hero-6.jpg',
    alt: 'Students reading at a shared table.',
    objectPosition: 'center 20%',
  },
  {
    src: '/hero-2.jpg',
    alt: 'Students standing together outside a school.',
    objectPosition: 'center 20%',
  },
  {
    src: '/hero-7.jpg',
    alt: 'Graduates seen from behind at a ceremony.',
    objectPosition: 'center 20%',
  },
]

/**
 * Deterministically selects a hero image for card/holder fallbacks when no
 * user-uploaded image is provided, avoiding SSR/CSR hydration mismatches.
 */
export function pickHeroFallback(key: string): HeroSlide {
  const normalized = key.trim()
  if (!normalized) return HERO_SLIDES[0]

  let hash = 2166136261
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  return HERO_SLIDES[(hash >>> 0) % HERO_SLIDES.length]
}
