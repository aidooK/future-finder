'use client'

import { useEffect, useState, type MouseEvent } from 'react'
import { useSavedOpportunities } from '@/components/ui/useSavedOpportunities'
import type { SavedOpportunity } from '@/lib/saved'

type SaveInput = Omit<SavedOpportunity, 'savedAt'> & { savedAt?: string }

type Props = {
  opportunity: SaveInput
  variant?: 'card' | 'detail' | 'text'
  className?: string
}

export default function SaveOpportunityButton({ opportunity, variant = 'card', className }: Props) {
  const { ready, isSaved, toggle } = useSavedOpportunities()
  const saved = ready && isSaved(opportunity.href)
  const [announce, setAnnounce] = useState('')

  useEffect(() => {
    if (!announce) return
    const timer = window.setTimeout(() => setAnnounce(''), 1600)
    return () => window.clearTimeout(timer)
  }, [announce])

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()
    const nextSaved = toggle(opportunity)
    setAnnounce(nextSaved ? 'Saved for later' : 'Removed from saved')
  }

  const label = saved ? 'Saved' : 'Save'
  const aria = saved ? `Remove ${opportunity.title} from saved opportunities` : `Save ${opportunity.title} for later`

  return (
    <>
      <button
        type="button"
        className={`save-btn save-btn-${variant}${saved ? ' is-saved' : ''}${className ? ` ${className}` : ''}`}
        aria-pressed={saved}
        aria-label={aria}
        title={saved ? 'Remove from saved' : 'Save for later'}
        onClick={handleClick}
        disabled={!ready}
      >
        <BookmarkIcon filled={saved} />
        {variant === 'card' ? <span className="sr-only">{label}</span> : <span>{label}</span>}
      </button>
      <span className="sr-only" aria-live="polite">{announce}</span>
    </>
  )
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {filled ? (
        <path fill="currentColor" d="M6 3.75A1.75 1.75 0 0 1 7.75 2h8.5A1.75 1.75 0 0 1 18 3.75v17.02a.75.75 0 0 1-1.2.6L12 17.3l-4.8 4.07a.75.75 0 0 1-1.2-.6V3.75Z" />
      ) : (
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7.75 3.5h8.5A1.25 1.25 0 0 1 17.5 4.75v15.1a.5.5 0 0 1-.8.4L12 16.35l-4.7 3.9a.5.5 0 0 1-.8-.4V4.75A1.25 1.25 0 0 1 7.75 3.5Z"
        />
      )}
    </svg>
  )
}
