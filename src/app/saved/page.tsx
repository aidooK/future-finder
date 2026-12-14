import type { Metadata } from 'next'
import SavedList from '@/components/ui/SavedList'

export const metadata: Metadata = {
  title: 'Saved Opportunities',
  description: 'Your shortlist of jobs, scholarships, and programmes saved on this device.',
  robots: { index: false, follow: false },
}

export default function SavedPage() {
  return (
    <div className="saved-page">
      <header className="saved-hero">
        <div className="saved-hero-inner">
          <p className="saved-eyebrow" data-reveal>Your shortlist</p>
          <h1 data-reveal data-reveal-delay="1">Saved opportunities</h1>
          <p data-reveal data-reveal-delay="2">
            Listings you save stay on this device. No account needed.
          </p>
        </div>
      </header>
      <SavedList />
    </div>
  )
}
