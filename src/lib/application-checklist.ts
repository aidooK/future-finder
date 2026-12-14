export type ChecklistItem = {
  id: string
  label: string
  hint?: string
}

const SHARED: ChecklistItem[] = [
  { id: 'deadline', label: 'Confirm the official deadline and timezone', hint: 'Check the source page, not only this listing.' },
  { id: 'eligibility', label: 'Confirm you meet eligibility requirements' },
  { id: 'docs-folder', label: 'Create a folder for PDFs and drafts' },
  { id: 'backup', label: 'Save a backup copy of every submitted file' },
]

const BY_CATEGORY: Record<string, ChecklistItem[]> = {
  jobs: [
    { id: 'cv', label: 'Update your CV for this role', hint: 'Mirror keywords from the job description.' },
    { id: 'cover', label: 'Write a targeted cover letter or email' },
    { id: 'certs', label: 'Gather certificates and transcripts' },
    { id: 'id', label: 'Prepare a valid ID / passport copy if required' },
    { id: 'refs', label: 'Ask referees before you submit' },
    { id: 'portal', label: 'Test the application portal or email address' },
  ],
  scholarships: [
    { id: 'transcripts', label: 'Request official transcripts early' },
    { id: 'essay', label: 'Draft and revise your scholarship essay' },
    { id: 'recs', label: 'Secure recommendation letters' },
    { id: 'passport', label: 'Confirm passport validity if studying abroad' },
    { id: 'budget', label: 'Note tuition, stipend, and living costs' },
    { id: 'proof', label: 'Collect proof of leadership or community work' },
  ],
  'study-abroad': [
    { id: 'program', label: 'Confirm programme dates and host country rules' },
    { id: 'passport', label: 'Check passport expiry (usually 6+ months)' },
    { id: 'funding', label: 'Map funding, visas, and insurance needs' },
    { id: 'transcripts', label: 'Prepare transcripts and language proof' },
    { id: 'statement', label: 'Write a clear statement of purpose' },
    { id: 'recs', label: 'Request academic recommendations' },
  ],
  entrepreneurship: [
    { id: 'pitch', label: 'Tighten your one-page pitch or deck' },
    { id: 'problem', label: 'Write the problem, customer, and traction in plain numbers' },
    { id: 'team', label: 'List founders, roles, and relevant experience' },
    { id: 'docs', label: 'Prepare registration or concept documents if asked' },
    { id: 'budget', label: 'Build a simple use-of-funds budget' },
    { id: 'refs', label: 'Identify mentors or partners who can vouch for you' },
  ],
}

export function checklistForCategory(category: string): ChecklistItem[] {
  const specific = BY_CATEGORY[category]
  if (!specific) return SHARED
  return [...specific, ...SHARED]
}

export function checklistStorageKey(category: string, slug: string): string {
  return `ff_checklist_v1:${category}/${slug}`
}
