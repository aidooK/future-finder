export type SuccessStory = {
  id: string
  name: string
  role: string
  outcome: string
  quote: string
  focus: 'scholarship' | 'job' | 'study-abroad' | 'entrepreneurship'
}

export const successStories: SuccessStory[] = [
  {
    id: 'kwesi-internship',
    name: 'Kwesi Boateng',
    role: 'Final-year engineering student',
    outcome: 'Paid internship at a Ghana fintech',
    quote: 'I saved three roles on Future Finder, tailored one CV per company, and applied the same week the listings went up. Speed mattered more than perfection.',
    focus: 'job',
  },
  {
    id: 'fatima-daad',
    name: 'Fatima Ibrahim',
    role: 'Social science graduate, Tamale',
    outcome: 'DAAD Leadership for Africa award',
    quote: 'The checklist forced me to gather transcripts and recommendations early. By the deadline I was reviewing, not scrambling.',
    focus: 'study-abroad',
  },
  {
    id: 'efe-tony',
    name: 'Efe Okoro',
    role: 'Agribusiness founder, Kumasi',
    outcome: 'Tony Elumelu Programme seed funding',
    quote: 'I treated the application like a customer pitch: problem, proof, and a clear ask. Mentors said that clarity set my idea apart.',
    focus: 'entrepreneurship',
  },
  {
    id: 'nana-mastercard',
    name: 'Nana Adjei',
    role: 'First-generation university applicant',
    outcome: 'Mastercard Foundation Scholars Program',
    quote: 'Reading other applicants’ stories helped me believe I belonged in the room. Then I wrote about my community work with numbers, not adjectives.',
    focus: 'scholarship',
  },
]
