import type { Metadata } from 'next'
import Link from 'next/link'
import VolunteerForm from '@/components/ui/VolunteerForm'
import { volunteerGeneralRequirements, volunteerRoles, type VolunteerRoleIcon } from '@/lib/volunteer-roles'

export const metadata: Metadata = {
  title: 'Volunteer | Future Finder',
  description: 'Join the Future Finder volunteer team: Social Media Coordinators (YouTube, Instagram, Facebook, LinkedIn), Graphic Designers, Video Editor, Opportunity Verification, Content Writers, Opportunity Researchers, HR Coordinator, and Operations Lead.',
}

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

          <ul className="volunteer-commitment-grid" aria-label="General volunteer commitment">
            {volunteerGeneralRequirements.map(item => (
              <li key={item.label} className="volunteer-commitment-item">
                <strong>{item.label}</strong>
                <p>{item.value}</p>
              </li>
            ))}
          </ul>

          <ul className="volunteer-role-list">
            {volunteerRoles.map((role, index) => (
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
  name: VolunteerRoleIcon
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

  if (name === 'verification') {
    return (
      <svg {...common}>
        <path d="M12 3 4.5 6v6c0 4.5 3.2 8.2 7.5 9 4.3-.8 7.5-4.5 7.5-9V6L12 3z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  }

  if (name === 'video') {
    return (
      <svg {...common}>
        <rect x="3" y="6" width="13" height="12" rx="2" />
        <path d="m16 10 5-3v10l-5-3z" />
      </svg>
    )
  }

  if (name === 'hr') {
    return (
      <svg {...common}>
        <circle cx="9.5" cy="8" r="3" />
        <path d="M4 19v-1a4.5 4.5 0 0 1 9 0v1" />
        <path d="M16 11h5" />
        <path d="M18.5 8.5v5" />
      </svg>
    )
  }

  if (name === 'operations') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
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

  return (
    <svg {...common}>
      <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
      <path d="m14.5 7.5 3 3" />
    </svg>
  )
}
