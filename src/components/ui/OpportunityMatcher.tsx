'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import OpportunityCard from '@/components/ui/OpportunityCard'
import { useEvaluatedNow } from '@/components/ui/useEvaluatedNow'
import type { PostMeta } from '@/lib/content'
import {
  matchOpportunities,
  type MatchAnswers,
  type MatchFocus,
  type MatchLocation,
  type MatchStage,
} from '@/lib/opportunity-match'
import { opportunityCardFromPost } from '@/lib/opportunity'

const STAGES: { value: MatchStage; label: string; hint: string }[] = [
  { value: 'student', label: 'Student', hint: 'In school or national service' },
  { value: 'graduate', label: 'Graduate', hint: 'Recently finished school' },
  { value: 'professional', label: 'Professional', hint: 'Working or building something' },
]

const FOCUSES: { value: MatchFocus; label: string }[] = [
  { value: 'any', label: 'Surprise me' },
  { value: 'jobs', label: 'Jobs & internships' },
  { value: 'scholarships', label: 'Scholarships' },
  { value: 'study-abroad', label: 'Study abroad' },
  { value: 'entrepreneurship', label: 'Entrepreneurship' },
]

const LOCATIONS: { value: MatchLocation; label: string }[] = [
  { value: 'any', label: 'Anywhere' },
  { value: 'ghana', label: 'Ghana' },
  { value: 'africa', label: 'Africa' },
  { value: 'international', label: 'International' },
  { value: 'remote', label: 'Remote' },
]

export default function OpportunityMatcher({
  posts,
  initialNow,
}: {
  posts: PostMeta[]
  initialNow: string
}) {
  const now = useEvaluatedNow(initialNow)
  const [step, setStep] = useState(0)
  const [stage, setStage] = useState<MatchStage | null>(null)
  const [focus, setFocus] = useState<MatchFocus | null>(null)
  const [location, setLocation] = useState<MatchLocation | null>(null)

  const answers: MatchAnswers | null = stage && focus && location
    ? { stage, focus, location }
    : null

  const matches = useMemo(() => {
    if (!answers) return []
    return matchOpportunities(posts, answers, now, 5)
  }, [answers, posts, now])

  function restart() {
    setStep(0)
    setStage(null)
    setFocus(null)
    setLocation(null)
  }

  return (
    <div className="matcher">
      <ol className="matcher-steps" aria-label="Matcher progress">
        {['You', 'Focus', 'Location', 'Matches'].map((label, index) => (
          <li key={label} className={index === step ? 'is-active' : index < step ? 'is-done' : undefined}>
            <span>{index + 1}</span> {label}
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <section className="matcher-panel" aria-labelledby="matcher-stage">
          <h2 id="matcher-stage">Where are you right now?</h2>
          <div className="matcher-options">
            {STAGES.map(option => (
              <button
                key={option.value}
                type="button"
                className={`matcher-option${stage === option.value ? ' is-selected' : ''}`}
                onClick={() => {
                  setStage(option.value)
                  setStep(1)
                }}
              >
                <strong>{option.label}</strong>
                <span>{option.hint}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="matcher-panel" aria-labelledby="matcher-focus">
          <h2 id="matcher-focus">What do you want to find?</h2>
          <div className="matcher-options">
            {FOCUSES.map(option => (
              <button
                key={option.value}
                type="button"
                className={`matcher-option${focus === option.value ? ' is-selected' : ''}`}
                onClick={() => {
                  setFocus(option.value)
                  setStep(2)
                }}
              >
                <strong>{option.label}</strong>
              </button>
            ))}
          </div>
          <button type="button" className="matcher-back" onClick={() => setStep(0)}>Back</button>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="matcher-panel" aria-labelledby="matcher-location">
          <h2 id="matcher-location">Where should it be?</h2>
          <div className="matcher-options">
            {LOCATIONS.map(option => (
              <button
                key={option.value}
                type="button"
                className={`matcher-option${location === option.value ? ' is-selected' : ''}`}
                onClick={() => {
                  setLocation(option.value)
                  setStep(3)
                }}
              >
                <strong>{option.label}</strong>
              </button>
            ))}
          </div>
          <button type="button" className="matcher-back" onClick={() => setStep(1)}>Back</button>
        </section>
      ) : null}

      {step === 3 && answers ? (
        <section className="matcher-panel" aria-labelledby="matcher-results">
          <h2 id="matcher-results">
            {matches.length > 0 ? `${matches.length} strong match${matches.length === 1 ? '' : 'es'}` : 'No open matches right now'}
          </h2>
          <p className="matcher-result-copy">
            {matches.length > 0
              ? 'These open listings fit your answers best. Save the ones you want to revisit.'
              : 'Try a broader focus or location, or browse the full boards while new listings are added.'}
          </p>

          {matches.length > 0 ? (
            <ul className="opportunity-grid matcher-grid">
              {matches.map(match => (
                <li key={`${match.item.category}-${match.item.slug}`}>
                  <OpportunityCard {...opportunityCardFromPost(match.item, now)} />
                  {match.reasons.length > 0 ? (
                    <p className="matcher-reasons">
                      {match.reasons.join(' · ')}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <div className="matcher-empty-actions">
              <Link href="/jobs/">Browse jobs</Link>
              <Link href="/scholarships/">Browse scholarships</Link>
            </div>
          )}

          <div className="matcher-footer-actions">
            <button type="button" className="matcher-back" onClick={restart}>Start over</button>
            <Link href="/saved/" className="matcher-saved-link">View saved opportunities</Link>
          </div>
        </section>
      ) : null}
    </div>
  )
}
