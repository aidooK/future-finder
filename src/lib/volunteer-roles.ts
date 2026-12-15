export type VolunteerRoleIcon =
  | 'social'
  | 'design'
  | 'video'
  | 'verification'
  | 'writing'
  | 'research'
  | 'hr'
  | 'operations'

export type VolunteerRole = {
  title: string
  slots: string
  icon: VolunteerRoleIcon
  description: string
  whatYouDo: string
  requirements: string[]
}

export const volunteerGeneralRequirements = [
  {
    label: 'Time Commitment',
    value: 'Typically 4–6 hours per week (flexible, remote).',
  },
  {
    label: 'Duration',
    value: '3-month volunteer contract (renewable based on performance).',
  },
  {
    label: 'Core Traits',
    value: 'Willingness to learn and grow, strong communication, ability to meet deadlines, and a genuine passion for connecting African youth with verified opportunities.',
  },
] as const

export const volunteerRoles: readonly VolunteerRole[] = [
  {
    title: 'Social Media Coordinator',
    slots: '3 openings',
    icon: 'social',
    description: 'YouTube, Meta (Instagram & Facebook), LinkedIn — manage daily posting, community engagement, and growth.',
    whatYouDo: 'Schedule and publish opportunity posts/videos, write engaging captions, reply to comments/DMs, and track basic engagement metrics.',
    requirements: [
      'Active familiarity with your chosen platform (Instagram Reels/Carousels, Facebook Pages/Groups, or YouTube uploads/Shorts/SEO).',
      'Good command of written English and attention to detail.',
      'Ability to stick to a consistent weekly posting schedule.',
      'Bonus: Basic experience with Meta Business Suite or YouTube Studio.',
    ],
  },
  {
    title: 'Graphic Designer',
    slots: '3 openings',
    icon: 'design',
    description: 'Help shape Future Finder’s visual identity by turning verified opportunities into clean, scroll-stopping graphics.',
    whatYouDo: 'Design flyers, social media carousels, website banners, newsletter announcements, and thumbnails using Future Finder’s brand templates.',
    requirements: [
      'Proficiency in design tools including Adobe Photoshop/Illustrator or Canva.',
      'Good eye for clean typography, spacing, and readable mobile layouts.',
      'Ability to deliver designs within 24–48 hours of request and take initiative.',
      'Note: Applicants will be asked to share 2–3 sample designs for reference.',
    ],
  },
  {
    title: 'Video Editor',
    slots: '1 opening',
    icon: 'video',
    description: 'Bring our opportunities and mentorship content to life through crisp, engaging short-form and long-form videos.',
    whatYouDo: 'Edit short-form videos (Reels, TikToks, YouTube Shorts) and occasional webinar highlights with captions, clean transitions, and background audio.',
    requirements: [
      'Hands-on experience with CapCut, Adobe Premiere Pro, DaVinci Resolve, or similar editing tools.',
      'Ability to add accurate, readable subtitles and maintain good pacing.',
      'Ability to take initiative with strong attention to detail.',
    ],
  },
  {
    title: 'Opportunity Verification',
    slots: '2 openings',
    icon: 'verification',
    description: 'Protect our community by ensuring every job, scholarship, and grant we share is 100% legitimate, active, and scam-free.',
    whatYouDo: 'Audit submitted links, verify official organizational domains/emails, check deadlines, and confirm there are no hidden application fees.',
    requirements: [
      'High attention to detail and strong critical thinking skills.',
      'Basic digital literacy (spotting suspicious links, fake domains, or expired calls).',
      'Honest, thorough, and methodical approach to checking facts before approving posts.',
    ],
  },
  {
    title: 'Content Writer',
    slots: '3 openings',
    icon: 'writing',
    description: 'Turn raw opportunity details into clear, structured, and easy-to-read blog posts for our website and social channels.',
    whatYouDo: 'Draft concise opportunity write-ups covering eligibility, benefits, deadlines, and clean application steps following our editorial template.',
    requirements: [
      'Clear, grammatically sound English writing skills.',
      'Ability to summarize complex guidelines into simple bullet points without missing key details.',
      'Comfortable working with Google Docs or basic MS Word.',
    ],
  },
  {
    title: 'Opportunity Researcher',
    slots: '2 openings',
    icon: 'research',
    description: 'Scout the internet daily to uncover high-value jobs, scholarships, fellowships, and grants for African youth.',
    whatYouDo: 'Source fresh, credible opportunities from official university portals, NGOs, tech companies, and foundations, and log them into our tracking sheet.',
    requirements: [
      'Strong online search skills and familiarity with reputable opportunity boards and organizations.',
      'Ability to meet a weekly quota of sourced leads ahead of deadlines.',
      'Organized and comfortable using Google Sheets.',
    ],
  },
  {
    title: 'Human Resources (HR) Coordinator',
    slots: '1 opening',
    icon: 'hr',
    description: 'Support team morale, onboarding, conflict resolution, and accountability across our volunteer teams.',
    whatYouDo: 'Assist with volunteer onboarding, track team performance and growth, maintain records, coordinate recognition initiatives, and resolve team issues.',
    requirements: [
      'Strong interpersonal, organizational, and communication skills.',
      'High level of discretion, professionalism, and empathy.',
      'Familiarity with Google Workspace (Docs, Sheets, Forms).',
    ],
  },
  {
    title: 'Operations Lead',
    slots: '1 opening',
    icon: 'operations',
    description: 'Keep our daily publishing engine running smoothly from sourcing to verification, design, web publication, and social publicity.',
    whatYouDo: 'Coordinate handoffs between Researchers, Verifiers, Writers, Designers, website team, and Social media; flag bottlenecks; and ensure weekly targets are met.',
    requirements: [
      'Prior experience leading a student club, project team, or volunteer group.',
      'Strong time management and problem-solving skills.',
      'Comfortable tracking tasks on WhatsApp, Trello, or Google Sheets.',
    ],
  },
] as const
