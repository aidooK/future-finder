'use client'

import Link from 'next/link'
import { useEvaluatedNow } from '@/components/ui/useEvaluatedNow'
import { ListingCards, OpenPosts } from '@/components/ui/OpenPosts'
import type { PostMeta } from '@/lib/content'
import { selectOpenJobs } from '@/lib/opportunity'

export default function HomeStudyEntrepreneurshipSection({
  studyAbroad,
  entrepreneurship,
  initialNow,
}: {
  studyAbroad: PostMeta[]
  entrepreneurship: PostMeta[]
  initialNow: string
}) {
  const now = useEvaluatedNow(initialNow)
  const openStudyAbroad = selectOpenJobs(studyAbroad, now, 2)
  const hasStudyAbroad = openStudyAbroad.length > 0

  return (
    <section style={{ background: '#fff', padding: '64px 24px' }}>
      <div
        style={{ maxWidth: 1200, margin: '0 auto' }}
        className={hasStudyAbroad ? 'two-col-section' : undefined}
      >
        {hasStudyAbroad ? (
          <div data-reveal="left">
            <ColumnHeading title="Study Abroad" href="/study-abroad/" />
            <ListingCards posts={openStudyAbroad} initialNow={initialNow} layout="stack" />
          </div>
        ) : null}

        <div data-reveal data-reveal-delay={hasStudyAbroad ? '2' : undefined}>
          <ColumnHeading title="Entrepreneurship" href="/entrepreneurship/" />
          {entrepreneurship.length > 0 ? (
            <OpenPosts
              posts={entrepreneurship}
              limit={2}
              initialNow={initialNow}
              layout={hasStudyAbroad ? 'stack' : 'grid'}
              empty="No entrepreneurship programs with an open deadline right now."
            />
          ) : (
            <p className="jobs-empty">
              No open entrepreneurship programs right now — browse{' '}
              <Link href="/entrepreneurship/" style={{ color: '#D32F2F', fontWeight: 700, textDecoration: 'none' }}>
                the entrepreneurship archive
              </Link>.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function ColumnHeading({ title, href }: { title: string; href: string }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 8 }}>
        <h2
          data-reveal
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 28,
            fontWeight: 700,
            color: '#1A1A1A',
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h2>
        <Link href={href} className="see-all-link">
          See All <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div style={{ width: 40, height: 3, background: '#D32F2F', borderRadius: 2 }} />
    </div>
  )
}
