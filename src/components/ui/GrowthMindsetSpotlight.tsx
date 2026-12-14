import Link from 'next/link'
import { HERO_SLIDES } from '@/lib/hero-images'

const spotlightSlide = HERO_SLIDES[2] ?? HERO_SLIDES[0]

export default function GrowthMindsetSpotlight() {
  return (
    <section className="mindset-spotlight-band" aria-labelledby="mindset-spotlight-heading">
      <div className="mindset-spotlight-inner">
        <div className="mindset-spotlight-card" data-reveal>
          <div className="mindset-spotlight-media">
            <img
              src={spotlightSlide.src}
              alt={spotlightSlide.alt}
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: spotlightSlide.objectPosition }}
            />
            <div className="mindset-spotlight-scrim" aria-hidden="true" />
            <p className="mindset-spotlight-caption">
              <SparkleIcon />
              <span>A little progress, every day.</span>
            </p>
          </div>

          <div className="mindset-spotlight-body">
            <p className="mindset-spotlight-eyebrow">More than opportunities. A mindset.</p>
            <h2 id="mindset-spotlight-heading" className="mindset-spotlight-title">
              The best investment?
              <br />
              The one you make in you.
            </h2>
            <p className="mindset-spotlight-copy">
              Practical guides, fresh perspectives, and the encouragement to keep going. Because who you become matters just as much as where you go.
            </p>
            <Link href="/growth-mindset/" className="mindset-spotlight-cta">
              Explore growth mindset
              <ArrowUpRightIcon />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
    </svg>
  )
}

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M7 17L17 7" />
      <path d="M9 7h8v8" />
    </svg>
  )
}
