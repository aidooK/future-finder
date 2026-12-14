'use client'

import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import CategoryEmptyState from '@/components/ui/CategoryEmptyState'
import CategoryHeader from '@/components/ui/CategoryHeader'
import OpportunityCard from '@/components/ui/OpportunityCard'
import RecentlyViewedStrip from '@/components/ui/RecentlyViewedStrip'
import { useEvaluatedNow } from '@/components/ui/useEvaluatedNow'
import type { PostMeta } from '@/lib/content'
import {
  countActiveListingFilters,
  filterListings,
  queryTokens,
  type DeadlineFilter,
  type LocationFilter,
} from '@/lib/listing-filters'
import {
  getDeadlineStatus,
  opportunityCardFromJob,
  opportunityCardFromPost,
  opportunityHeading,
  sortJobsForBoard,
  type DeadlineInput,
  type JobCardModel,
  type OpportunityType,
} from '@/lib/opportunity'

const TYPE_ORDER: OpportunityType[] = ['Internship', 'Job', 'Recruitment', 'National Service']

type SortMode = 'open-first' | 'newest'

export default function CategoryBrowser({
  label,
  description,
  initialNow,
  lead,
  folder,
  jobs,
  posts,
  beforeResults,
}: {
  label: string
  description: string
  initialNow: string
  lead: string
  folder: string
  jobs?: JobCardModel[]
  posts?: PostMeta[]
  beforeResults?: ReactNode
}) {
  const now = useEvaluatedNow(initialNow)
  const isJobs = Boolean(jobs)
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [jobType, setJobType] = useState('')
  const [deadline, setDeadline] = useState<DeadlineFilter>('all')
  const [location, setLocation] = useState<LocationFilter>('all')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sort, setSort] = useState<SortMode>('open-first')
  const firstFilterRef = useRef<HTMLSelectElement>(null)
  const filtersToggleRef = useRef<HTMLButtonElement>(null)
  const source = jobs ?? posts ?? []
  const searching = query.trim() !== deferredQuery.trim()

  const types = useMemo(() => {
    if (!jobs) return []
    const present = new Set(jobs.map(job => job.opportunityType))
    return TYPE_ORDER.filter(type => present.has(type))
  }, [jobs])

  const openInSource = useMemo(
    () => source.filter(item => getDeadlineStatus(item, now).state !== 'closed').length,
    [source, now],
  )

  const activeFilterCount = countActiveListingFilters({
    query: deferredQuery,
    jobType: isJobs ? jobType : '',
    deadline,
    location,
  })
  const filtering = activeFilterCount > 0

  const filtered = useMemo(() => {
    const hasQuery = queryTokens(deferredQuery).length > 0
    const order = <T extends DeadlineInput & { date?: string; slug?: string }>(items: T[]) => {
      if (hasQuery) return items
      if (sort === 'newest') {
        return items.slice().sort((a, b) => {
          const byDate = (b.date || '').localeCompare(a.date || '')
          if (byDate !== 0) return byDate
          return (a.slug || '').localeCompare(b.slug || '')
        })
      }
      return sortJobsForBoard(items, now)
    }

    if (jobs) {
      const narrowed = filterListings(
        jobs.map(job => ({
          ...job,
          organization: opportunityHeading(job.title).organization,
          eligibility: job.eligibility,
        })),
        now,
        { query: deferredQuery, jobType, deadline, location },
      )
      return order(narrowed)
    }

    const narrowed = filterListings(posts ?? [], now, {
      query: deferredQuery,
      deadline,
      location,
    })
    return order(narrowed)
  }, [jobs, posts, jobType, deferredQuery, deadline, location, sort, now])

  const closedCount = filtered.filter(item => getDeadlineStatus(item, now).state === 'closed').length
  const countLabel = searching
    ? 'Updating results…'
    : `${filtered.length} ${filtered.length === 1 ? 'opportunity' : 'opportunities'}`

  useEffect(() => {
    if (filtersOpen) firstFilterRef.current?.focus()
  }, [filtersOpen])

  function reset() {
    setQuery('')
    setJobType('')
    setDeadline('all')
    setLocation('all')
  }

  return (
    <>
      <CategoryHeader label={label} description={description}>
        {source.length > 0 ? (
          <div className={`category-controls${filtersOpen ? ' is-filters-open' : ''}`}>
            <div className="category-field category-field-search">
              <label htmlFor="listing-search">{isJobs ? 'Search jobs or organizations' : 'Search listings'}</label>
              <input
                id="listing-search"
                type="search"
                value={query}
                placeholder={isJobs ? 'Title, organization, location…' : 'Title, location, tags…'}
                autoComplete="off"
                spellCheck={false}
                onChange={event => setQuery(event.target.value)}
              />
              {query.trim() ? (
                <p className="category-search-hint" aria-live="polite">
                  {searching
                    ? 'Filtering as you type…'
                    : filtered.length === 0
                      ? 'No matches for that search'
                      : `Showing best matches for “${deferredQuery.trim()}”`}
                </p>
              ) : null}
            </div>

            <button
              ref={filtersToggleRef}
              className="category-filters-toggle"
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="listing-filters"
              onClick={() => setFiltersOpen(open => !open)}
            >
              {filtering ? `Filters (${activeFilterCount})` : 'Filters'}
            </button>

            <div
              id="listing-filters"
              className="category-filters-panel"
              onKeyDown={event => {
                if (event.key !== 'Escape' || !window.matchMedia('(max-width: 699px)').matches) return
                setFiltersOpen(false)
                filtersToggleRef.current?.focus()
              }}
            >
              {isJobs && types.length > 0 ? (
                <div className="category-field category-field-type">
                  <label htmlFor="listing-type">Job type</label>
                  <select
                    ref={firstFilterRef}
                    id="listing-type"
                    value={jobType}
                    onChange={event => setJobType(event.target.value)}
                  >
                    <option value="">All types</option>
                    {types.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
              ) : null}

              <div className="category-field category-field-deadline">
                <label htmlFor="listing-deadline">Deadline</label>
                <select
                  ref={isJobs && types.length > 0 ? undefined : firstFilterRef}
                  id="listing-deadline"
                  value={deadline}
                  onChange={event => setDeadline(event.target.value as DeadlineFilter)}
                >
                  <option value="all">Any deadline</option>
                  <option value="open">Open now</option>
                  <option value="closing-soon">Closing soon</option>
                  <option value="closed">Applications closed</option>
                </select>
              </div>

              <div className="category-field category-field-location">
                <label htmlFor="listing-location">Location</label>
                <select
                  id="listing-location"
                  value={location}
                  onChange={event => setLocation(event.target.value as LocationFilter)}
                >
                  <option value="all">Any location</option>
                  <option value="ghana">Ghana</option>
                  <option value="africa">Africa</option>
                  <option value="international">International</option>
                  <option value="remote">Remote</option>
                </select>
              </div>
            </div>

            {filtering ? (
              <button className="category-reset" type="button" onClick={reset}>Reset</button>
            ) : null}
          </div>
        ) : null}
      </CategoryHeader>

      {beforeResults}

      <RecentlyViewedStrip limit={3} />

      <section className="category-results">
        <div className="listing-wrap">
          {source.length === 0 ? (
            <CategoryEmptyState folder={folder} label={label} mode="no-posts" />
          ) : (
            <>
              <div className="results-toolbar">
                <p className="results-count" aria-live="polite">{countLabel}</p>
                <div className="category-field category-field-sort">
                  <label htmlFor="listing-sort">Sort</label>
                  <select
                    id="listing-sort"
                    value={sort}
                    disabled={queryTokens(deferredQuery).length > 0}
                    onChange={event => setSort(event.target.value as SortMode)}
                  >
                    <option value="open-first">Open first</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>
              </div>
              {openInSource === 0 ? (
                <CategoryEmptyState folder={folder} label={label} mode="no-open" />
              ) : null}
              {sort === 'open-first' && queryTokens(deferredQuery).length === 0 ? (
                <p className="jobs-board-note">
                  {lead}
                  {closedCount > 0 ? ' Listings whose applications have closed stay here and are marked Applications closed.' : ''}
                </p>
              ) : null}
              {filtered.length === 0 ? (
                <CategoryEmptyState
                  folder={folder}
                  label={label}
                  mode="filters"
                  onReset={reset}
                />
              ) : isJobs ? (
                <ul className="opportunity-grid">
                  {(filtered as JobCardModel[]).map(job => (
                    <li key={job.slug}>
                      <OpportunityCard {...opportunityCardFromJob(job, now)} />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="opportunity-grid">
                  {(filtered as PostMeta[]).map(post => (
                    <li key={post.slug}>
                      <OpportunityCard {...opportunityCardFromPost(post, now)} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
