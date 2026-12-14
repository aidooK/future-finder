import Link from 'next/link'
import { successStories, type SuccessStory } from '@/lib/success-stories'

const FOCUS_HREF: Record<SuccessStory['focus'], string> = {
  scholarship: '/scholarships/',
  job: '/jobs/',
  'study-abroad': '/study-abroad/',
  entrepreneurship: '/entrepreneurship/',
}

export default function SuccessStories({ limit = 5 }: { limit?: number }) {
  const stories = successStories.slice(0, limit)

  return (
    <section className="success-stories" aria-labelledby="success-stories-heading">
      <div className="success-stories-inner">
        <div className="success-stories-head" data-reveal>
          <p className="success-eyebrow">From readers</p>
          <h2 id="success-stories-heading">Success stories</h2>
          <p className="success-copy">
            Short notes from African applicants who turned a listing into an offer, award, or next step.
          </p>
        </div>
        <ul className="success-stories-grid">
          {stories.map((story, index) => (
            <li
              key={story.id}
              className="success-story-card"
              data-reveal
              data-reveal-delay={String(Math.min(index + 1, 5)) as '1' | '2' | '3' | '4' | '5'}
            >
              <p className="success-outcome">{story.outcome}</p>
              <blockquote>
                <p>“{story.quote}”</p>
              </blockquote>
              <div className="success-meta">
                <strong>{story.name}</strong>
                <span>{story.role}</span>
              </div>
              <Link className="success-link" href={FOCUS_HREF[story.focus]}>
                Explore similar opportunities <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
