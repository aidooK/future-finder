'use client'

import Link from 'next/link'
import OpportunityCard from '@/components/ui/OpportunityCard'
import { useSavedOpportunities } from '@/components/ui/useSavedOpportunities'

export default function SavedList() {
  const { items, ready, count, remove, clear } = useSavedOpportunities()

  return (
    <>
      <section className="saved-body">
        <div className="saved-toolbar">
          <p className="saved-count" aria-live="polite">
            {!ready ? 'Loading saved listings…' : count === 0 ? 'No saved opportunities yet' : `${count} saved ${count === 1 ? 'opportunity' : 'opportunities'}`}
          </p>
          {ready && count > 0 ? (
            <button type="button" className="saved-clear" onClick={clear}>
              Clear all
            </button>
          ) : null}
        </div>

        {!ready ? (
          <p className="saved-empty-copy">Loading your shortlist…</p>
        ) : count === 0 ? (
          <div className="saved-empty" data-reveal>
            <h2>Nothing saved yet</h2>
            <p>Tap the bookmark on any opportunity card to build a shortlist you can revisit later.</p>
            <div className="saved-empty-actions">
              <Link href="/jobs/">Browse jobs</Link>
              <Link href="/scholarships/">Browse scholarships</Link>
            </div>
          </div>
        ) : (
          <ul className="opportunity-grid saved-grid">
            {items.map(item => (
              <li key={item.href}>
                <div className="saved-card-wrap">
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
                  <button
                    type="button"
                    className="saved-remove"
                    onClick={() => remove(item.href)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
