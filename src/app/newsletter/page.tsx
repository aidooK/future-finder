import FeatureCards from '@/components/ui/FeatureCards'
import DigestPreview from '@/components/ui/DigestPreview'
import NewsletterSignup from '@/components/ui/NewsletterSignup'
import { getAllPosts } from '@/lib/content'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Opportunity updates',
  description: 'Get jobs, scholarships, and funding opportunities for African applicants by email.',
}

export default function NewsletterPage() {
  const posts = getAllPosts()
  const initialNow = new Date().toISOString()

  return (
    <>
      <NewsletterSignup variant="band" headingLevel="h1" />
      <DigestPreview posts={posts} initialNow={initialNow} />
      <FeatureCards />
    </>
  )
}
