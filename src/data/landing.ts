export interface ProcessStep {
  number: string
  title: string
  label: string
  description: string
  detail: string
}

export interface ExperienceCategory {
  id: string
  index: string
  title: string
  subtitle: string
  description: string
  accent: 'amaranth' | 'brook-green' | 'pomelo-olive' | 'thulian-pink'
  sampleContext: string
  imageAlt: string
}

export const NAV_LINKS = [
  { label: 'Explore', href: '#explore' },
  { label: 'How It Works', href: '#how-it-works' },
] as const

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Enter a Scenario',
    label: 'Context before theory',
    description:
      'Step into a carefully authored workplace moment—complete with roles, competing priorities, background documents, and real human dynamics.',
    detail: 'Grounded briefs shaped around the realities of your field.',
  },
  {
    number: '02',
    title: 'Make Decisions',
    label: 'Consequence in motion',
    description:
      'Respond as events unfold. Navigate ambiguous trade-offs, draft messages, align stakeholders, and commit to judgment calls under realistic pressure.',
    detail: 'Every choice reshapes the people, timeline, and stakes ahead.',
  },
  {
    number: '03',
    title: 'Learn Through Feedback',
    label: 'Insight that lingers',
    description:
      'Receive nuanced, reflective feedback on what worked, what shifted, and why. Revisit turning points to experiment with stronger approaches.',
    detail: 'Designed to build instinct, clarity, and repeatable confidence.',
  },
]

export const EXPERIENCE_CATEGORIES: ExperienceCategory[] = [
  {
    id: 'business-entrepreneurship',
    index: '01',
    title: 'Business & Entrepreneurship',
    subtitle: 'Strategy, growth & high-stakes calls',
    description:
      'Test founder judgment across pricing shifts, investor alignment, resource trade-offs, and market pivots before the stakes are real.',
    accent: 'amaranth',
    sampleContext: 'Boardroom & venture scenarios',
    imageAlt: 'Two founders reviewing strategy notes and a laptop in a sunlit studio office',
  },
  {
    id: 'healthcare-operations',
    index: '02',
    title: 'Healthcare & Operations',
    subtitle: 'Coordination, triage & calm execution',
    description:
      'Practice clear handoffs, capacity planning, and cross-functional decision making in environments where clarity and composure matter most.',
    accent: 'brook-green',
    sampleContext: 'Clinical & service operations',
    imageAlt: 'Two healthcare operations specialists consulting calmly in a sunlit clinic corridor',
  },
  {
    id: 'events-management',
    index: '03',
    title: 'Events & Management',
    subtitle: 'Timing, logistics & live adaptation',
    description:
      'Lead complex productions from early blueprint to live execution—balancing vendors, budgets, teams, and unexpected last-minute changes.',
    accent: 'pomelo-olive',
    sampleContext: 'Production & leadership tracks',
    imageAlt: 'An event producer inspecting architectural venue plans in natural daylight',
  },
  {
    id: 'communication-workplace',
    index: '04',
    title: 'Communication & Workplace',
    subtitle: 'Dialogue, trust & influence',
    description:
      'Build fluency in difficult conversations, constructive feedback, negotiation, and collaborative leadership across diverse teams.',
    accent: 'thulian-pink',
    sampleContext: 'Interpersonal & team dynamics',
    imageAlt: 'Two colleagues engaged in a thoughtful conversation in a warm lounge',
  },
]
