import { categoryMeta } from './categories.ts'

const RELATED: Record<string, string[]> = {
  jobs: ['scholarships', 'entrepreneurship', 'growth-mindset'],
  scholarships: ['study-abroad', 'jobs', 'growth-mindset'],
  'study-abroad': ['scholarships', 'growth-mindset', 'jobs'],
  entrepreneurship: ['jobs', 'scholarships', 'growth-mindset'],
  'growth-mindset': ['jobs', 'scholarships', 'study-abroad'],
}

export function relatedCategories(folder: string, limit = 3): { slug: string; label: string; href: string }[] {
  const slugs = RELATED[folder] || Object.keys(categoryMeta).filter(slug => slug !== folder)
  return slugs.slice(0, limit).map(slug => ({
    slug,
    label: categoryMeta[slug]?.label || slug,
    href: `/${slug}/`,
  }))
}
