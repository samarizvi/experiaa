export type CharacterId = 'maya' | 'arjun' | 'elena' | 'noah'

export interface TeamCharacter {
  id: CharacterId
  name: string
  role: string
  activity: string
  personality: string
  responsibilities: string[]
  accent: string
  shirtColor: string
  pantsColor: string
  hairColor: string
  skinColor: string
  position: [number, number, number]
  rotationY: number
  conversation: {
    speaker: string
    line: string
  }[]
}

export interface DecisionOption {
  id: string
  label: string
  tag: string
  summary: string
  mood: 'calm' | 'urgent' | 'bold'
  outcomeTitle: string
  outcomeText: string
  teamReaction: {
    name: string
    quote: string
  }[]
  metrics: {
    label: string
    value: string
  }[]
}

export interface WorldExperience {
  id: string
  index: string
  title: string
  category: string
  description: string
  accent: string
  bgTint: string
  lightColor: string
  fogColor: string
  previewImageKey: 'business' | 'healthcare' | 'events' | 'communication'
  duration: string
  focusSkills: string[]
  keyChallenge: string
}

export const TEAM_CHARACTERS: TeamCharacter[] = [
  {
    id: 'maya',
    name: 'Maya Patel',
    role: 'Product Lead',
    activity: 'Working on a laptop',
    personality: 'Sharp, composed, and quietly pragmatic under pressure.',
    responsibilities: [
      'Owns launch scope & client alignment',
      'Balances product vision with engineering reality',
      'Translates feedback into clear priorities',
    ],
    accent: '#C84B43',
    shirtColor: '#C84B43',
    pantsColor: '#2A2F36',
    hairColor: '#221814',
    skinColor: '#C88D68',
    position: [-2.75, 0, -0.3],
    rotationY: 0.42,
    conversation: [
      {
        speaker: 'Maya',
        line: 'If we trim the custom analytics export tonight, the core onboarding stays rock solid for launch.',
      },
      {
        speaker: 'Arjun',
        line: 'Agreed — I can keep the live dashboard reliable if we freeze the schema by 4 PM.',
      },
    ],
  },
  {
    id: 'arjun',
    name: 'Arjun Rao',
    role: 'Engineering Lead',
    activity: 'Discussing near the central desk',
    personality: 'Methodical, candid, and fiercely protective of system quality.',
    responsibilities: [
      'Leads technical architecture & release stability',
      'Spots hidden integration risks early',
      'Keeps the team grounded in realistic timelines',
    ],
    accent: '#2449A5',
    shirtColor: '#2449A5',
    pantsColor: '#3A342E',
    hairColor: '#1D1816',
    skinColor: '#B87B54',
    position: [-0.35, 0, 0.35],
    rotationY: 0.85,
    conversation: [
      {
        speaker: 'Arjun',
        line: 'We can ship the client change in two hours, but only if we pause two secondary features right now.',
      },
      {
        speaker: 'Elena',
        line: 'Let me walk the client through that trade-off before we touch the build.',
      },
    ],
  },
  {
    id: 'elena',
    name: 'Elena Morales',
    role: 'Client & Operations Lead',
    activity: 'Discussing near the central desk',
    personality: 'Warm, persuasive, and skilled at diffusing tense stakeholder calls.',
    responsibilities: [
      'Manages executive & client expectations',
      'Aligns schedules across design and engineering',
      'Negotiates pragmatic compromises',
    ],
    accent: '#D6A832',
    shirtColor: '#F2D477',
    pantsColor: '#2E2A27',
    hairColor: '#3C251B',
    skinColor: '#D9A682',
    position: [0.65, 0, 0.1],
    rotationY: -0.92,
    conversation: [
      {
        speaker: 'Elena',
        line: 'The client mostly cares about showing progress to their board at 6 PM. Clarity beats perfection today.',
      },
      {
        speaker: 'Arjun',
        line: 'Then give me 90 minutes with a locked brief and we will hit it cleanly.',
      },
    ],
  },
  {
    id: 'noah',
    name: 'Noah Lindqvist',
    role: 'Strategy & Design Lead',
    activity: 'Reviewing the launch presentation',
    personality: 'Observant, imaginative, and focused on human impact and clarity.',
    responsibilities: [
      'Crafts narrative flow & executive decks',
      'Prototypes alternative user journeys rapidly',
      'Surfaces blind spots in team assumptions',
    ],
    accent: '#557872',
    shirtColor: '#83A6A0',
    pantsColor: '#3E4244',
    hairColor: '#8B6240',
    skinColor: '#E8BFA3',
    position: [2.7, 0, -1.05],
    rotationY: -0.55,
    conversation: [
      {
        speaker: 'Noah',
        line: 'I reshaped the opening slide around the revised brief so the team has one shared story.',
      },
      {
        speaker: 'Maya',
        line: 'Perfect — send it over before our quick standup.',
      },
    ],
  },
]

export const CRISIS_OBJECTIVES = [
  'Assess which client changes are essential vs. deferrable.',
  'Protect launch stability with only 120 minutes remaining.',
  'Keep the team calm, aligned, and clear on ownership.',
  'Deliver a credible response before the executive review.',
]

export const DECISION_OPTIONS: DecisionOption[] = [
  {
    id: 'negotiate-scope',
    label: 'Negotiate a focused scope',
    tag: 'Collaborative',
    summary: 'Propose delivering the top priority change live today, with the rest queued for tomorrow morning.',
    mood: 'calm',
    outcomeTitle: 'Client buys into a clear phased plan',
    outcomeText:
      'Your concise framing gives the client confidence without forcing a reckless scramble. Engineering stabilizes the build while Elena sends a clear timeline.',
    teamReaction: [
      {
        name: 'Elena',
        quote: 'That call took the heat out of the room. They appreciated the honesty and structure.',
      },
      {
        name: 'Arjun',
        quote: 'Shipping clean code on a locked scope — this is how we actually hit 6 PM.',
      },
    ],
    metrics: [
      { label: 'Client Trust', value: 'High' },
      { label: 'Team Calm', value: 'Steady' },
      { label: 'Launch Risk', value: 'Low' },
    ],
  },
  {
    id: 'all-hands-sprint',
    label: 'Rally an all-hands sprint',
    tag: 'High Tempo',
    summary: 'Accept every change immediately, split tasks in parallel, and push straight to the deadline.',
    mood: 'urgent',
    outcomeTitle: 'Fast momentum, razor-thin margin',
    outcomeText:
      'The team moves with impressive energy and completes most of the list, though fatigue rises and QA time shrinks to just twelve minutes before launch.',
    teamReaction: [
      {
        name: 'Maya',
        quote: 'We are moving fast, but I am watching the edge cases closely. Stay vocal if anything breaks.',
      },
      {
        name: 'Noah',
        quote: 'I updated the deck to match the new flow — fingers crossed the live demo holds.',
      },
    ],
    metrics: [
      { label: 'Client Trust', value: 'Very High' },
      { label: 'Team Calm', value: 'Strained' },
      { label: 'Launch Risk', value: 'Elevated' },
    ],
  },
  {
    id: 'protect-original',
    label: 'Hold the original launch & demo next steps',
    tag: 'Principled',
    summary: 'Ship the polished original build on schedule and pair it with an interactive roadmap of the new requests.',
    mood: 'bold',
    outcomeTitle: 'Reliability wins long-term respect',
    outcomeText:
      'The client is initially surprised, yet the crisp, bug-free presentation and thoughtfully mapped next phase quickly restore confidence in your leadership.',
    teamReaction: [
      {
        name: 'Arjun',
        quote: 'Zero regressions and a rock-solid demo. We earned breathing room to build the update right.',
      },
      {
        name: 'Maya',
        quote: 'Clear boundaries set the tone for every future sprint with this client.',
      },
    ],
    metrics: [
      { label: 'Client Trust', value: 'Strong' },
      { label: 'Team Calm', value: 'High' },
      { label: 'Launch Risk', value: 'Minimal' },
    ],
  },
]

export const FOUR_WORLDS: WorldExperience[] = [
  {
    id: 'startup-under-pressure',
    index: '01',
    title: 'Startup Under Pressure',
    category: 'Business & Entrepreneurship',
    description:
      'Lead a product team through a sudden client pivot, shrinking runway, and a board presentation two hours away.',
    accent: '#2449A5',
    bgTint: '#E2E9F7',
    lightColor: '#DBE5FA',
    fogColor: '#E9ECF4',
    previewImageKey: 'business',
    duration: '15–25 min',
    focusSkills: ['Prioritisation', 'Stakeholder Negotiation', 'Strategic Trade-offs'],
    keyChallenge: 'Balance ambition against reliability before launch.',
  },
  {
    id: 'hospital-critical-day',
    index: '02',
    title: 'Hospital on a Critical Day',
    category: 'Healthcare & Operations',
    description:
      'Coordinate emergency room handoffs, triage priorities, and resource bottlenecks when capacity suddenly peaks.',
    accent: '#557872',
    bgTint: '#E1ECE9',
    lightColor: '#CFE3DE',
    fogColor: '#E5EEEC',
    previewImageKey: 'healthcare',
    duration: '20–30 min',
    focusSkills: ['Calm Triage', 'Clear Handoffs', 'Systems Thinking'],
    keyChallenge: 'Maintain clarity and care quality under rapid change.',
  },
  {
    id: 'the-event-crisis',
    index: '03',
    title: 'The Event Crisis',
    category: 'Events & Management',
    description:
      'Direct a flagship live summit when a keynote speaker cancels, weather shifts outdoors, and vendors fall behind.',
    accent: '#B98C22',
    bgTint: '#FAF0CD',
    lightColor: '#FAE8A7',
    fogColor: '#F6EED5',
    previewImageKey: 'events',
    duration: '15–20 min',
    focusSkills: ['Live Adaptation', 'Vendor Coordination', 'Team Composure'],
    keyChallenge: 'Turn rolling surprises into a seamless guest experience.',
  },
  {
    id: 'the-difficult-conversation',
    index: '04',
    title: 'The Difficult Conversation',
    category: 'Communication & Workplace',
    description:
      'Navigate a sensitive feedback meeting where trust, candor, and empathy determine how the team moves forward.',
    accent: '#C84B43',
    bgTint: '#F6E1DF',
    lightColor: '#F4C9C5',
    fogColor: '#F2E5E2',
    previewImageKey: 'communication',
    duration: '10–15 min',
    focusSkills: ['Active Listening', 'Constructive Candor', 'Conflict Resolution'],
    keyChallenge: 'Address hard truths while strengthening psychological safety.',
  },
]
