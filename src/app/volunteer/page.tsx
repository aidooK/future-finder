import type { Metadata } from 'next'
import Link from 'next/link'
import VolunteerForm from '@/components/ui/VolunteerForm'

export const metadata: Metadata = {
  title: 'Volunteer | Future Finder',
  description: 'Join the Future Finder volunteer team in social media, design, research, writing, web development, or community moderation.',
}

const roles = [
  {
    title: 'Social Media',
    slots: '3 openings',
    icon: 'social' as const,
    description: 'Help grow and engage our community with clear, consistent posts across our channels.',
    requirements: [
      'Confident writing short social copy and captions.',
      'Can schedule posts consistently each week.',
      'Shares monthly performance ideas from simple analytics.',
    ],
  },
  {
    title: 'Graphics Design',
    slots: '1–2 openings',
    icon: 'design' as const,
    description: 'Create visuals for social posts and branded materials that make opportunities easy to notice.',
    requirements: [
      'Strong Canva or Adobe design workflow.',
      'Can follow brand colors, spacing, and visual hierarchy.',
      'Delivers editable source files with each design set.',
    ],
  },
  {
    title: 'Research',
    slots: '3 openings',
    icon: 'research' as const,
    description: 'Find and verify opportunities so every listing stays grounded in a credible source.',
    requirements: [
      'Strong attention to detail when checking sources.',
      'Can verify deadlines, eligibility, and official links.',
      'Comfortable summarizing findings in clear notes.',
    ],
  },
  {
    title: 'Writing',
    slots: '3–4 openings',
    icon: 'writing' as const,
    description: 'Write clear articles, captions, and updates that help African youth act on real openings.',
    requirements: [
      'Clear, concise writing in plain English.',
      'Can adapt tone for web, newsletter, and social copy.',
      'Able to deliver drafts and revise from feedback quickly.',
    ],
  },
  {
    title: 'Web Development',
    slots: '1 opening',
    icon: 'web' as const,
    description: 'Help maintain and improve the site so applicants can find and apply to listings quickly.',
    requirements: [
      'Comfortable with React and Next.js fundamentals.',
      'Can ship responsive UI fixes and improvements.',
      'Writes clean, testable code with clear commit notes.',
    ],
  },
  {
    title: 'Community Moderation',
    slots: '5 openings',
    icon: 'community' as const,
    description: 'Keep community spaces welcoming, safe, and useful for people looking for their next step.',
    requirements: [
      'Excellent communication and conflict de-escalation.',
      'Can enforce guidelines fairly and consistently.',
      'Responds quickly to reports and member questions.',
    ],
  },
]

export default function VolunteerPage() {
  return (
    <div className="volunteer-page">
      <header className="volunteer-hero">
        <div className="volunteer-hero-inner">
          <p className="volunteer-eyebrow" data-reveal>Join the team</p>
          <h1 data-reveal data-reveal-delay="1">Volunteer with Future Finder</h1>
          <p data-reveal data-reveal-delay="2">
            Help African youth find jobs, scholarships, and programmes. Contribute a few hours a week and gain real experience with a dedicated editorial team.
          </p>
        </div>
      </header>

      <div className="volunteer-body">
        <section className="volunteer-roles" aria-labelledby="roles-heading">
          <div className="volunteer-section-head" data-reveal>
            <p className="volunteer-eyebrow">Open roles</p>
            <h2 id="roles-heading">Where you can help</h2>
            <p>
              Every role is unpaid volunteer work. You will collaborate with the team, build a portfolio of real work, and support listings that reach applicants across Africa.
            </p>
          </div>

          <ul className="volunteer-role-list">
            {roles.map((role, index) => (
              <li
                key={role.title}
                className="volunteer-role-card"
                data-reveal
                data-reveal-delay={String(Math.min(index + 1, 6)) as '1' | '2' | '3' | '4' | '5' | '6'}
              >
                <div className="volunteer-role-flip">
                  <article className="volunteer-role-face volunteer-role-front">
                    <span className="volunteer-role-badge" aria-hidden="true">
                      <RoleIcon name={role.icon} />
                    </span>
                    <div className="volunteer-role-copy">
                      <div className="volunteer-role-title-row">
                        <h3>{role.title}</h3>
                        <span className="volunteer-role-slots">{role.slots}</span>
                      </div>
                      <p>{role.description}</p>
                    </div>
                  </article>
                  <article className="volunteer-role-face volunteer-role-back">
                    <h3>{role.title} requirements</h3>
                    <ul>
                      {role.requirements.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <Link
                      className="volunteer-role-cta"
                      href={`/volunteer/?role=${encodeURIComponent(role.title)}#apply-form`}
                    >
                      Apply for {role.title}
                    </Link>
                  </article>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="volunteer-apply" id="apply-form" aria-labelledby="apply-heading">
          <div className="volunteer-section-head" data-reveal>
            <p className="volunteer-eyebrow">Application</p>
            <h2 id="apply-heading">Apply to volunteer</h2>
            <p>
              Tell us which role fits you and how you can help. We read every application and reply within about a week.
            </p>
          </div>
          <div data-reveal data-reveal-delay="1">
            <VolunteerForm />
          </div>
        </section>
      </div>
    </div>
  )
}

function RoleIcon({
  name,
}: {
  name: 'social' | 'design' | 'research' | 'writing' | 'web' | 'community'
}) {
  const common = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    focusable: false as const,
  }

  if (name === 'social') {
    return (
      <svg {...common}>
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="M8.4 10.8 15.6 6.2" />
        <path d="M8.5 13.3 15.5 17.7" />
      </svg>
    )
  }

  if (name === 'design') {
    return (
      <svg {...common}>
        <path d="M12 3 4.5 7.5v9L12 21l7.5-4.5v-9L12 3z" />
        <path d="M12 12 4.5 7.5" />
        <path d="M12 12v9" />
        <path d="M12 12 19.5 7.5" />
      </svg>
    )
  }

  if (name === 'research') {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" />
      </svg>
    )
  }

  if (name === 'writing') {
    return (
      <svg {...common}>
        <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
        <path d="m14.5 7.5 3 3" />
      </svg>
    )
  }

  if (name === 'web') {
    return (
      <svg {...common}>
        <rect x="3.5" y="4.5" width="17" height="12" rx="2" />
        <path d="M8 20h8" />
        <path d="M12 16.5V20" />
        <path d="M8 9h2.5l1.5 3 1.5-3H16" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <path d="M16 19v-1.2A3.3 3.3 0 0 0 12.7 14.5H8.3A3.3 3.3 0 0 0 5 17.8V19" />
      <circle cx="10.5" cy="8.5" r="3" />
      <path d="M19 19v-1a2.8 2.8 0 0 0-2.1-2.7" />
      <path d="M15.2 5.7a3 3 0 0 1 0 5.6" />
    </svg>
  )
}
