'use client'

import Link from 'next/link'
import OpportunityCard from '@/components/ui/OpportunityCard'
import { useRecentlyViewed } from '@/components/ui/useRecentlyViewed'

export default function RecentlyViewedStrip({
  excludeHref,
  limit = 4,
}: {
  excludeHref?: string
  limit?: number
}) {
  const { items, ready, clear } = useRecentlyViewed()
  const visible = items
    .filter(item => !excludeHref || item.href !== excludeHref)
    .slice(0, limit)

  if (!ready || visible.length === 0) return null

  return (
    <section className="recently-viewed" aria-labelledby="recently-viewed-heading">
      <div className="recently-viewed-inner">
        <div className="recently-viewed-head" data-reveal>
          <div>
            <p className="recently-viewed-eyebrow">Continue</p>
            <h2 id="recently-viewed-heading">You looked at</h2>
          </div>
          <div className="recently-viewed-actions">
            <Link href="/saved/" className="recently-viewed-link">Saved</Link>
            <button type="button" className="recently-viewed-clear" onClick={clear}>
              Clear
            </button>
          </div>
        </div>
        <ul className="opportunity-grid recently-viewed-grid">
          {visible.map(item => (
            <li key={item.href}>
              <OpportunityCard
                title={item.title}
                href={item.href}
                organization={item.organization}
                location={item.location}
                typeLabel={item.typeLabel}
                category={item.category}
                deadline={item.deadline}
                image={item.image}
                thumbnail={item.thumbnail}
                poster={item.poster}
                thumbnailType={item.thumbnailType}
                thumbnailPosition={item.thumbnailPosition}
                imageAlt={item.imageAlt}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
