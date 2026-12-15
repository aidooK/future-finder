'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { contactEmail } from '@/lib/contact'
import { volunteerRoles } from '@/lib/volunteer-roles'

const roleOptions = volunteerRoles.map(role => role.title)
type RoleOption = (typeof roleOptions)[number]

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  country: '',
  role: '',
  experience: '',
  why: '',
  availability: '',
  sampleLink: '',
}

export default function VolunteerForm() {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')

  const applyRequestedRole = useCallback((requestedRole: RoleOption) => {
    setForm(previous => (
      previous.role === requestedRole
        ? previous
        : { ...previous, role: requestedRole }
    ))
    setStatus(previous => (previous === 'success' ? 'idle' : previous))
  }, [])

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    setForm(previous => ({ ...previous, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setStatus('sending')

    try {
      const response = await fetch('https://formspree.io/f/mykaeyye', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...form,
          _subject: `FF Volunteer Application — ${form.role} — ${form.name}`,
        }),
      })
      if (response.ok) {
        setStatus('success')
        setForm(emptyForm)
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="volunteer-success" role="status">
        <span className="volunteer-success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="m8.5 12.5 2.5 2.5 4.5-5" />
          </svg>
        </span>
        <h3>Application received</h3>
        <p>
          Thank you for your interest in joining Future Finder. We will review your application and be in touch shortly.
        </p>
      </div>
    )
  }

  return (
    <form className="volunteer-form" onSubmit={handleSubmit} noValidate={false}>
      <Suspense fallback={null}>
        <VolunteerRoleQuerySync onRole={applyRequestedRole} />
      </Suspense>
      {isRoleOption(form.role) ? (
        <p className="volunteer-role-selected">
          Applying for: <strong>{form.role}</strong>
        </p>
      ) : null}
      <div className="volunteer-form-grid">
        <div className="volunteer-field">
          <label htmlFor="volunteer-name">Full name *</label>
          <input
            id="volunteer-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            autoComplete="name"
            placeholder="Your full name"
          />
        </div>
        <div className="volunteer-field">
          <label htmlFor="volunteer-email">Email address *</label>
          <input
            id="volunteer-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            autoComplete="email"
            placeholder="you@email.com"
          />
        </div>
        <div className="volunteer-field">
          <label htmlFor="volunteer-phone">Phone / WhatsApp</label>
          <input
            id="volunteer-phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            autoComplete="tel"
            placeholder="+233 XX XXX XXXX"
          />
        </div>
        <div className="volunteer-field">
          <label htmlFor="volunteer-country">Country *</label>
          <input
            id="volunteer-country"
            name="country"
            value={form.country}
            onChange={handleChange}
            required
            autoComplete="country-name"
            placeholder="Ghana"
          />
        </div>
      </div>

      <div className="volunteer-field">
        <label htmlFor="volunteer-role">Which role are you applying for? *</label>
        <select id="volunteer-role" name="role" value={form.role} onChange={handleChange} required>
          <option value="">Select a role</option>
          {roleOptions.map(role => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>

      <div className="volunteer-field">
        <label htmlFor="volunteer-availability">Hours you can commit each week *</label>
        <select
          id="volunteer-availability"
          name="availability"
          value={form.availability}
          onChange={handleChange}
          required
        >
          <option value="">Select availability</option>
          <option value="1-3 hours">1–3 hours per week</option>
          <option value="3-5 hours">3–5 hours per week</option>
          <option value="5-10 hours">5–10 hours per week</option>
          <option value="10+ hours">10+ hours per week</option>
        </select>
      </div>

      <div className="volunteer-field">
        <label htmlFor="volunteer-experience">Relevant experience or skills *</label>
        <textarea
          id="volunteer-experience"
          name="experience"
          value={form.experience}
          onChange={handleChange}
          required
          rows={3}
          placeholder="Skills, tools, or past work that fits this role"
        />
      </div>

      <div className="volunteer-field">
        <label htmlFor="volunteer-why">Why do you want to volunteer with Future Finder? *</label>
        <textarea
          id="volunteer-why"
          name="why"
          value={form.why}
          onChange={handleChange}
          required
          rows={4}
          placeholder="What draws you to this mission, and what you hope to contribute"
        />
      </div>

      <div className="volunteer-field">
        <label htmlFor="volunteer-sample-link">
          Practical screening: Portfolio, sample design/writing link, or a legitimate open scholarship/job link for African youth *
        </label>
        <input
          id="volunteer-sample-link"
          name="sampleLink"
          type="url"
          value={form.sampleLink}
          onChange={handleChange}
          required
          placeholder="https://..."
        />
      </div>

      {status === 'error' ? (
        <p className="volunteer-form-error" role="alert">
          Something went wrong. Email us directly at{' '}
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      ) : null}

      <button type="submit" className="volunteer-submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Submitting…' : 'Submit application'}
      </button>

      <p className="volunteer-form-note">
        We review applications within 5–7 business days. Questions? Email{' '}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>
    </form>
  )
}

function VolunteerRoleQuerySync({ onRole }: { onRole: (role: RoleOption) => void }) {
  const searchParams = useSearchParams()

  useEffect(() => {
    const requestedRole = searchParams.get('role')
    if (!requestedRole || !isRoleOption(requestedRole)) return
    onRole(requestedRole)
  }, [searchParams, onRole])

  return null
}

function isRoleOption(value: string): value is RoleOption {
  return roleOptions.includes(value as RoleOption)
}
