import type { Metadata } from 'next'
import Link from 'next/link'
import OpportunityMatcher from '@/components/ui/OpportunityMatcher'
import { getAllPosts } from '@/lib/content'

export const metadata: Metadata = {
  title: 'What should I apply for?',
  description: 'Answer three quick questions and get open jobs, scholarships, and programmes matched to you.',
}

export default function MatchPage() {
  const posts = getAllPosts().filter(post => post.category !== 'growth-mindset')
  const initialNow = new Date().toISOString()

  return (
    <div className="match-page">
      <header className="match-hero">
        <div className="match-hero-inner">
          <p className="match-eyebrow" data-reveal>Opportunity matcher</p>
          <h1 data-reveal data-reveal-delay="1">What should I apply for?</h1>
          <p data-reveal data-reveal-delay="2">
            Three quick questions. We surface open listings that fit your stage, focus, and location.
          </p>
          <p className="match-hero-note" data-reveal data-reveal-delay="3">
            Prefer browsing? <Link href="/jobs/">Jobs</Link>, <Link href="/scholarships/">scholarships</Link>, or <Link href="/saved/">saved</Link>.
          </p>
        </div>
      </header>
      <div className="match-body">
        <OpportunityMatcher posts={posts} initialNow={initialNow} />
      </div>
    </div>
  )
}
