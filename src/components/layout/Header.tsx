'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useSavedOpportunities } from '@/components/ui/useSavedOpportunities'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Jobs', href: '/jobs/' },
  { label: 'Scholarships', href: '/scholarships/' },
  { label: 'Study Abroad', href: '/study-abroad/' },
  { label: 'Entrepreneurship', href: '/entrepreneurship/' },
  { label: 'Growth Mindset', href: '/growth-mindset/' },
]

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const { count, ready } = useSavedOpportunities()

  const matchActive = pathname === '/match/' || pathname.startsWith('/match/')
  const savedActive = pathname === '/saved/' || pathname.startsWith('/saved/')

  const savedLabel = ready && count > 0
    ? `Saved opportunities, ${count > 99 ? '99+' : count}`
    : 'Saved opportunities'

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .site-header {
          background: rgba(250, 248, 245, 0.96);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 50;
          border-bottom: 1px solid rgba(26, 26, 26, 0.08);
        }
        .header-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 74px;
          gap: 14px;
        }
        .brand-link {
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
          min-height: 44px;
        }
        .site-logo {
          height: 44px;
          width: auto;
          display: block;
          object-fit: contain;
        }
        .desktop-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          flex: 1;
          min-width: 0;
        }
        .nav-tab {
          position: relative;
          display: inline-flex;
          align-items: center;
          color: #2B2B2B;
          text-decoration: none;
          font-family: var(--font-body), system-ui, sans-serif;
          font-size: 13.5px;
          font-weight: 500;
          padding: 10px 2px;
          white-space: nowrap;
          transition: color 0.15s ease;
        }
        .nav-tab:hover { color: #C93B2B; }
        .nav-tab-active {
          color: #C93B2B;
          font-weight: 600;
        }
        .nav-tab-active::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: 2px;
          height: 2px;
          background: #C93B2B;
          border-radius: 2px;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .nav-tools {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .nav-tool {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 999px;
          color: #2B2B2B;
          text-decoration: none;
          transition: color 0.15s ease, background 0.15s ease;
        }
        .nav-tool:hover {
          color: #C93B2B;
          background: rgba(201, 59, 43, 0.08);
        }
        .nav-tool-active {
          color: #C93B2B !important;
          background: rgba(201, 59, 43, 0.12);
        }
        .nav-tool svg { width: 19px; height: 19px; display: block; }
        .nav-tool-count {
          position: absolute;
          top: 1px;
          right: 0px;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          border-radius: 999px;
          background: #C93B2B;
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          line-height: 16px;
          text-align: center;
          box-shadow: 0 0 0 2px #FAF8F5;
        }
        .nav-cta {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #C93B2B;
          color: #fff;
          text-decoration: none;
          font-family: var(--font-body), system-ui, sans-serif;
          font-size: 13px;
          font-weight: 600;
          padding: 10px 16px;
          border-radius: 8px;
          white-space: nowrap;
          transition: background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
          box-shadow: 0 2px 8px rgba(201, 59, 43, 0.22);
        }
        .nav-cta:hover {
          background: #B03022;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(201, 59, 43, 0.32);
        }
        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          flex-direction: column;
          gap: 5px;
          color: #1A1A1A;
        }
        .mobile-drawer {
          background: #FAF8F5;
          border-top: 1px solid rgba(26, 26, 26, 0.08);
          padding: 12px 24px 24px;
        }
        .mobile-nav-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          color: #2B2B2B;
          text-decoration: none;
          font-family: var(--font-body), system-ui, sans-serif;
          font-size: 15px;
          font-weight: 500;
          padding: 13px 0;
          border-bottom: 1px solid rgba(26, 26, 26, 0.08);
        }
        .mobile-nav-link-active {
          color: #C93B2B;
          font-weight: 600;
        }
        @media (max-width: 1080px) {
          .desktop-nav { display: none !important; }
          .nav-cta { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .header-inner { height: 64px; padding: 0 18px; }
          .site-logo { height: 36px; }
        }
      ` }} />

      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand-link" aria-label="Future Finder home">
            <img src="/logo.png" alt="Future Finder" className="site-logo" width={241} height={128} decoding="async" />
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map(item => {
              const active = item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-tab${active ? ' nav-tab-active' : ''}`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="header-right">
            <div className="nav-tools" aria-label="Quick tools">
              <Link
                href="/match/"
                className={`nav-tool${matchActive ? ' nav-tool-active' : ''}`}
                aria-label="Search and match opportunities"
                title="Search & match opportunities"
              >
                <SearchIcon />
              </Link>
              <Link
                href="/saved/"
                className={`nav-tool${savedActive ? ' nav-tool-active' : ''}`}
                aria-label={savedLabel}
                title="Saved opportunities"
              >
                <BookmarkIcon />
                {ready && count > 0 ? (
                  <span className="nav-tool-count" aria-hidden="true">{count > 99 ? '99+' : count}</span>
                ) : null}
              </Link>
            </div>

            <Link href="/newsletter/" className="nav-cta">
              Get updates <ArrowUpRightIcon />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(v => !v)}
              className="mobile-menu-btn"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              <span style={{ width: 22, height: 2, background: 'currentColor', display: 'block', transition: 'all 0.2s', transform: mobileOpen ? 'rotate(45deg) translate(5px,5px)' : 'none' }} />
              <span style={{ width: 22, height: 2, background: 'currentColor', display: 'block', opacity: mobileOpen ? 0 : 1, transition: 'opacity 0.2s' }} />
              <span style={{ width: 22, height: 2, background: 'currentColor', display: 'block', transition: 'all 0.2s', transform: mobileOpen ? 'rotate(-45deg) translate(5px,-5px)' : 'none' }} />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer">
            {navItems.map(item => {
              const active = item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`mobile-nav-link${active ? ' mobile-nav-link-active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              )
            })}

            <Link
              href="/newsletter/"
              onClick={() => setMobileOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                marginTop: 16,
                background: '#C93B2B',
                color: '#fff',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 600,
                fontFamily: 'var(--font-body), system-ui, sans-serif',
                padding: '13px 20px',
                borderRadius: 8,
              }}
            >
              Get updates <ArrowUpRightIcon />
            </Link>
          </div>
        )}
      </header>
    </>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7.5" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  )
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.75 3.5h8.5A1.25 1.25 0 0 1 17.5 4.75v15.1a.5.5 0 0 1-.8.4L12 16.35l-4.7 3.9a.5.5 0 0 1-.8-.4V4.75A1.25 1.25 0 0 1 7.75 3.5Z" />
    </svg>
  )
}

function ArrowUpRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  )
}
