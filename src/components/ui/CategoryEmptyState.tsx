import Link from 'next/link'
import { relatedCategories } from '@/lib/related-categories'

export default function CategoryEmptyState({
  folder,
  label,
  mode,
  onReset,
}: {
  folder: string
  label: string
  mode: 'filters' | 'no-open' | 'no-posts'
  onReset?: () => void
}) {
  const related = relatedCategories(folder)

  const title = mode === 'filters'
    ? 'No listings match these filters'
    : mode === 'no-open'
      ? `No open ${label.toLowerCase()} right now`
      : `No ${label.toLowerCase()} posted yet`

  const copy = mode === 'filters'
    ? 'Try clearing filters, browsing a related board, or get free alerts when new listings go up.'
    : mode === 'no-open'
      ? 'Closed listings may still appear below. Explore a related board or get alerts for new openings.'
      : 'Check a related category or subscribe for alerts when new opportunities are published.'

  return (
    <div className="category-empty-cta" role="status">
      <h2>{title}</h2>
      <p>{copy}</p>
      <div className="category-empty-actions">
        {mode === 'filters' && onReset ? (
          <button type="button" className="category-empty-primary" onClick={onReset}>
            Reset filters
          </button>
        ) : null}
        <Link href="/about/#newsletter" className={mode === 'filters' ? 'category-empty-secondary' : 'category-empty-primary'}>
          Get free alerts
        </Link>
        <Link href="/match/" className="category-empty-secondary">
          Try the matcher
        </Link>
      </div>
      {related.length > 0 ? (
        <div className="category-empty-related">
          <p>Related boards</p>
          <ul>
            {related.map(item => (
              <li key={item.slug}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
