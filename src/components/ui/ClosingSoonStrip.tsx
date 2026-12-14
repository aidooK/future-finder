'use client'

import Link from 'next/link'
import OpportunityCard from '@/components/ui/OpportunityCard'
import { useEvaluatedNow } from '@/components/ui/useEvaluatedNow'
import type { PostMeta } from '@/lib/content'
import {
  opportunityCardFromJob,
  opportunityCardFromPost,
  selectClosingSoon,
  type JobCardModel,
} from '@/lib/opportunity'

type ClosingItem =
  | { kind: 'job'; item: JobCardModel }
  | { kind: 'post'; item: PostMeta }

export function mergeClosingSoon(
  jobs: readonly JobCardModel[],
  posts: readonly PostMeta[],
  now: Date,
  limit: number,
): ClosingItem[] {
  const jobItems = selectClosingSoon(jobs, now, limit).map(item => ({ kind: 'job' as const, item }))
  const postItems = selectClosingSoon(posts, now, limit).map(item => ({ kind: 'post' as const, item }))

  return [...jobItems, ...postItems]
    .sort((a, b) => {
      const aDeadline = String(a.item.deadline || '')
      const bDeadline = String(b.item.deadline || '')
      const byDeadline = aDeadline.localeCompare(bDeadline)
      if (byDeadline !== 0) return byDeadline
      const aDate = a.item.date || ''
      const bDate = b.item.date || ''
      return bDate.localeCompare(aDate)
    })
    .slice(0, limit)
}

export default function ClosingSoonStrip({
  jobs,
  posts,
  initialNow,
  limit = 6,
}: {
  jobs: JobCardModel[]
  posts: PostMeta[]
  initialNow: string
  limit?: number
}) {
  const now = useEvaluatedNow(initialNow)
  const listing = mergeClosingSoon(jobs, posts, now, limit)

  if (listing.length === 0) return null

  return (
    <section className="closing-soon" aria-labelledby="closing-soon-heading">
      <div className="closing-soon-inner">
        <div className="closing-soon-head" data-reveal>
          <div>
            <p className="closing-soon-eyebrow">Act now</p>
            <h2 id="closing-soon-heading">Closing soon</h2>
            <p className="closing-soon-copy">Deadlines within the next two weeks — apply while they are still open.</p>
          </div>
          <Link href="/jobs/" className="closing-soon-link">
            Browse all opportunities <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ul className="opportunity-grid closing-soon-grid">
          {listing.map(entry => {
            const card = entry.kind === 'job'
              ? opportunityCardFromJob(entry.item, now)
              : opportunityCardFromPost(entry.item, now)
            const key = entry.kind === 'job'
              ? `job-${entry.item.slug}`
              : `${entry.item.category}-${entry.item.slug}`
            return (
              <li key={key}>
                <OpportunityCard {...card} />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
