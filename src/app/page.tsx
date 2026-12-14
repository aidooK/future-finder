import Link from 'next/link'
import { getAllPosts, getJobCards } from '@/lib/content'
import ClosingSoonStrip from '@/components/ui/ClosingSoonStrip'
import { LatestJobs } from '@/components/ui/JobLists'
import { OpenPosts } from '@/components/ui/OpenPosts'
import HeroSection from '@/components/ui/HeroSection'
import CategoryNav from '@/components/ui/CategoryNav'
import RecentlyViewedStrip from '@/components/ui/RecentlyViewedStrip'
import GrowthMindsetSpotlight from '@/components/ui/GrowthMindsetSpotlight'
import HomeStudyEntrepreneurshipSection from '@/components/ui/HomeStudyEntrepreneurshipSection'

export default function HomePage() {
  const jobs = getJobCards()
  const evaluatedAt = new Date().toISOString()
  const scholarships = getAllPosts('scholarships')
  const studyAbroad = getAllPosts('study-abroad')
  const entrepreneurship = getAllPosts('entrepreneurship')
  const closingPosts = [...scholarships, ...studyAbroad, ...entrepreneurship]

  return (
    <>
      <link rel="preload" as="image" href="/hero-3.jpg" fetchPriority="high" />
      <style>{`
        .two-col-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
        }
        .see-all-link {
          font-family: var(--font-lato);
          font-size: 12px;
          font-weight: 700;
          color: #D32F2F;
          text-decoration: none;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          transition: transform 0.2s ease, color 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .see-all-link:hover {
          color: #B71C1C;
          transform: translateX(3px);
        }
        .see-all-link:focus-visible {
          outline: 3px solid #1565C0;
          outline-offset: 3px;
          border-radius: 4px;
        }
        @media (prefers-reduced-motion: reduce) {
          .see-all-link,
          .see-all-link:hover { transition: none; transform: none; }
        }
        @media (max-width: 768px) {
          .two-col-section { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* ── HERO ── */}
      <HeroSection />

      <CategoryNav />

      <RecentlyViewedStrip limit={4} />

      <section className="home-match-cta" aria-labelledby="home-match-heading">
        <div className="home-match-cta-inner" data-reveal>
          <div>
            <p className="home-match-eyebrow">Not sure where to start?</p>
            <h2 id="home-match-heading">What should I apply for?</h2>
            <p>Answer three questions and get open listings matched to your stage and location.</p>
          </div>
          <Link href="/match/" className="home-match-link">Try the matcher <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <ClosingSoonStrip jobs={jobs} posts={closingPosts} initialNow={evaluatedAt} />

      {/* ── LATEST JOBS ── */}
      <SectionBlock
        plain
        title="Latest jobs and internships"
        subtitle="Open roles and internships, with who can apply and when applications close."
        href="/jobs/"
        linkLabel="Browse all jobs and internships"
        linkClassName="jobs-index-link"
        bg="#F4F6F8"
      >
        {jobs.length > 0 ? <LatestJobs jobs={jobs} initialNow={evaluatedAt} /> : <EmptyState category="jobs" />}
      </SectionBlock>

      {/* ── SCHOLARSHIPS ── */}
      <SectionBlock
        plain
        title="Open scholarships"
        href="/scholarships/"
        linkLabel="Browse all scholarships"
        linkClassName="jobs-index-link"
        bg="#F4F6F8"
      >
        {scholarships.length > 0 ? (
          <OpenPosts posts={scholarships} limit={3} initialNow={evaluatedAt} empty="No scholarships with an open deadline right now." />
        ) : <EmptyState category="scholarships" />}
      </SectionBlock>

      {/* ── STUDY ABROAD + ENTREPRENEURSHIP ── */}
      <HomeStudyEntrepreneurshipSection
        studyAbroad={studyAbroad}
        entrepreneurship={entrepreneurship}
        initialNow={evaluatedAt}
      />

      {/* ── GROWTH MINDSET SPOTLIGHT ── */}
      <GrowthMindsetSpotlight />
    </>
  )
}

function SectionHeading({
  title,
  href,
  subtitle,
  linkLabel = 'See All',
  linkClassName = 'see-all-link',
  plain = false,
}: {
  title: string
  href: string
  subtitle?: string
  linkLabel?: string
  linkClassName?: string
  plain?: boolean
}) {
  return (
    <div className={plain ? 'opportunity-section-head' : undefined} style={plain ? undefined : { marginBottom: 24 }}>
      <div className={plain ? 'opportunity-head-row' : undefined} style={plain ? undefined : { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 8 }}>
        <h2 className={plain ? 'opportunity-heading' : undefined} data-reveal style={plain ? undefined : { fontFamily: 'var(--font-heading)', fontSize: 28, fontWeight: 700, color: '#1A1A1A', letterSpacing: '-0.02em' }}>{title}</h2>
        <Link href={href} className={linkClassName}>
          {linkLabel} <span aria-hidden="true">→</span>
        </Link>
      </div>
      {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
      {plain ? null : <div style={{ width: 44, height: 3, background: '#D32F2F', borderRadius: 2 }} />}
    </div>
  )
}

function SectionBlock({
  title,
  href,
  bg,
  children,
  subtitle,
  linkLabel,
  linkClassName,
  plain = false,
}: {
  title: string
  href: string
  bg: string
  children: React.ReactNode
  subtitle?: string
  linkLabel?: string
  linkClassName?: string
  plain?: boolean
}) {
  return (
    <section style={{ background: bg, padding: '64px 24px' }}>
      <div style={{ maxWidth: plain ? 1160 : 1200, margin: '0 auto' }}>
        <SectionHeading title={title} href={href} subtitle={subtitle} linkLabel={linkLabel} linkClassName={linkClassName} plain={plain} />
        {children}
      </div>
    </section>
  )
}

function EmptyState({ category }: { category: string }) {
  return (
    <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', border: '2px dashed #E5E5E5', borderRadius: 8 }}>
      <p style={{ fontFamily: 'var(--font-lato)', fontSize: 14, color: '#aaa' }}>
        Add your first <code style={{ background: '#f5f5f5', padding: '2px 6px', borderRadius: 3 }}>content/{category}/</code> MDX file to publish here.
      </p>
    </div>
  )
}
