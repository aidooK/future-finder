'use client'

import Link from 'next/link'
import OpportunityCard from '@/components/ui/OpportunityCard'
import { useEvaluatedNow } from '@/components/ui/useEvaluatedNow'
import type { PostMeta } from '@/lib/content'
import { opportunityCardFromPost, selectDigestPreview } from '@/lib/opportunity'

export default function DigestPreview({
  posts,
  initialNow,
  limit = 3,
}: {
  posts: PostMeta[]
  initialNow: string
  limit?: number
}) {
  const now = useEvaluatedNow(initialNow)
  const digest = selectDigestPreview(posts, now, limit)

  if (digest.length === 0) return null

  return (
    <section className="digest-preview" aria-labelledby="digest-heading">
      <div className="digest-preview-inner">
        <div className="digest-preview-head" data-reveal>
          <p className="digest-eyebrow">This week&apos;s sample</p>
          <h2 id="digest-heading">What a digest looks like</h2>
          <p className="digest-copy">
            Subscribers get open opportunities like these — jobs, scholarships, and funding worth applying for.
          </p>
        </div>
        <ul className="opportunity-grid digest-grid">
          {digest.map(post => (
            <li key={`${post.category}-${post.slug}`}>
              <OpportunityCard {...opportunityCardFromPost(post, now)} />
            </li>
          ))}
        </ul>
        <p className="digest-footnote" data-reveal>
          Want these in your inbox?{' '}
          <a href="#newsletter">Subscribe free</a>
          {' · '}
          <Link href="/jobs/">Browse all listings</Link>
        </p>
      </div>
    </section>
  )
}
