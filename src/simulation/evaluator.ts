import type {
  GrowthReport,
  ScenarioConfig,
  SimulationState,
  SkillAssessment,
  SkillKey,
  TeammateFeedback,
} from './types'

const SKILL_META: Record<SkillKey, { label: string; focus: string }> = {
  leadership: {
    label: 'Leadership',
    focus: 'Setting direction, protecting clarity, and owning trade-offs.',
  },
  communication: {
    label: 'Communication',
    focus: 'Listening to roles, framing expectations, and aligning stakeholders.',
  },
  teamwork: {
    label: 'Teamwork',
    focus: 'Balancing diverse perspectives and sustaining team morale.',
  },
  adaptability: {
    label: 'Adaptability',
    focus: 'Responding calmly when scope, timelines, or risks shift.',
  },
  decisionMaking: {
    label: 'Decision-Making',
    focus: 'Evaluating consequences rather than chasing every request blindly.',
  },
}

function clamp(val: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(val)))
}

function toTier(score: number): SkillAssessment['tier'] {
  if (score >= 76) return 'Strong'
  if (score >= 54) return 'Developing'
  return 'Emerging'
}

export function generateGrowthReport(
  scenario: ScenarioConfig,
  state: SimulationState,
  engineModeLabel: string
): GrowthReport {
  const { clientTrust, teamMorale, quality, timeRemaining } = state.metrics
  const consultedCount = state.consultedCharacterIds.length
  const totalChats = state.chatHistory.filter((m) => m.sender === 'player').length
  const freeTextDecisions = state.decisions.filter((d) => d.isFreeText).length

  // Transparent rubric calculation grounded in observed session data
  const rubricScores: Record<SkillKey, { score: number; evidence: string[] }> = {
    leadership: {
      score: clamp(42 + state.skillPoints.leadership + (quality >= 70 ? 10 : 0) + (clientTrust >= 70 ? 8 : 0)),
      evidence: [
        `Completed ${state.decisions.length} structured decision point(s) as ${scenario.role}.`,
        timeRemaining >= 20
          ? `Finished with ${timeRemaining} min remaining for handoff and rehearsal.`
          : `Finished near the wire with ${timeRemaining} min remaining.`,
      ],
    },
    communication: {
      score: clamp(
        38 +
          state.skillPoints.communication +
          consultedCount * 8 +
          Math.min(totalChats * 3, 12) +
          (freeTextDecisions > 0 ? 6 : 0)
      ),
      evidence: [
        `Consulted ${consultedCount} of ${scenario.characters.length} teammates directly.`,
        totalChats > 0
          ? `Sent ${totalChats} message(s) exploring team viewpoints.`
          : 'Relied mainly on decision prompts without direct teammate dialogue.',
        ...(freeTextDecisions > 0
          ? [`Used custom free-text response(s) ${freeTextDecisions} time(s).`]
          : []),
      ],
    },
    teamwork: {
      score: clamp(
        40 +
          state.skillPoints.teamwork +
          (teamMorale >= 70 ? 16 : teamMorale >= 50 ? 8 : -4) +
          consultedCount * 5
      ),
      evidence: [
        `Ending team morale: ${teamMorale}/100.`,
        `Balanced viewpoints across ${consultedCount} consulted role(s).`,
      ],
    },
    adaptability: {
      score: clamp(
        42 +
          state.skillPoints.adaptability +
          (state.flags.includes('negotiated_scope') || state.flags.includes('rehearsed_demo') ? 10 : 0) +
          (clientTrust >= 60 && quality >= 60 ? 8 : 0)
      ),
      evidence: [
        state.flags.includes('accepted_all_scope')
          ? 'Took on full scope expansion under time pressure.'
          : 'Scoped or prioritized deliverables to stay agile.',
        `Final product quality stability: ${quality}/100.`,
      ],
    },
    decisionMaking: {
      score: clamp(
        42 +
          state.skillPoints.decisionMaking +
          (clientTrust + quality + teamMorale) / 12
      ),
      evidence: [
        `Resulting metrics — Client Trust ${clientTrust}, Quality ${quality}, Morale ${teamMorale}.`,
        `Recorded ${state.decisions.length} consecutive trade-off decisions.`,
      ],
    },
  }

  const skills: SkillAssessment[] = (Object.keys(SKILL_META) as SkillKey[]).map((key) => {
    const s = rubricScores[key]
    return {
      key,
      label: SKILL_META[key].label,
      score: s.score,
      tier: toTier(s.score),
      evidence: s.evidence,
      summary: SKILL_META[key].focus,
    }
  })

  // Overall outcome tier derived from ending metrics
  const composite = (clientTrust + teamMorale + quality) / 3
  let outcomeTier: GrowthReport['outcomeTier'] = 'balanced'
  let outcomeTitle = 'Balanced Delivery Under Pressure'
  let outcomeSummary =
    'Your team delivered a workable launch while navigating competing opinions. Clear trade-offs kept the project moving forward.'

  if (composite >= 74 && quality >= 65 && clientTrust >= 65) {
    outcomeTier = 'strong'
    outcomeTitle = 'Composed & High-Trust Delivery'
    outcomeSummary =
      'You balanced client ambition, engineering stability, and team morale remarkably well under tight constraints. The executive review landed with confidence.'
  } else if (composite < 48 || quality < 40 || clientTrust < 40) {
    outcomeTier = 'critical'
    outcomeTitle = 'Rocky Launch — Hard Lessons Earned'
    outcomeSummary =
      'The delivery strain exposed friction across scope, quality, or stakeholder trust. Replaying with earlier alignment and clearer boundaries will change the outcome.'
  } else if (teamMorale < 50 || quality < 55) {
    outcomeTier = 'strained'
    outcomeTitle = 'Delivered, With Visible Friction'
    outcomeSummary =
      'You got the project across the finish line, though the pace took a toll on either system stability or team energy. Stronger scoping buffers can prevent burnout next time.'
  }

  const sortedSkills = [...skills].sort((a, b) => b.score - a.score)
  const strengths = sortedSkills.slice(0, 2).map(
    (s) => `${s.label} (${s.score}/100): ${s.evidence[0]}`
  )
  const areasToImprove = sortedSkills.slice(-2).reverse().map((s) => {
    if (s.key === 'communication' && consultedCount < scenario.characters.length) {
      return `Communication (${s.score}/100): Check in with all teammates before locking major scope calls.`
    }
    if (s.key === 'teamwork' && teamMorale < 65) {
      return `Teamwork (${s.score}/100): Watch team morale earlier when stacking urgent deliverables.`
    }
    if (s.key === 'adaptability' && quality < 65) {
      return `Adaptability (${s.score}/100): Protect a short verification buffer before any live client demo.`
    }
    return `${s.label} (${s.score}/100): Revisit trade-offs where short-term urgency competed with long-term stability.`
  })

  const teammateFeedback: TeammateFeedback[] = scenario.characters.map((char) => {
    const cs = state.characterStates[char.id]
    const trust = cs?.trust ?? char.initialTrust
    let comment = ''

    if (char.id === 'arjun') {
      comment =
        quality >= 70
          ? 'Thank you for respecting technical reality. Our demo held firm and we have clean code to build on.'
          : 'We pushed close to the edge on stability. Locking scope 15 minutes earlier would have cut our risk dramatically.'
    } else if (char.id === 'elena') {
      comment =
        clientTrust >= 70
          ? 'Your framing kept the client confident and gave me a credible story for the board call.'
          : 'Next round, let us align on client messaging earlier so expectations never outpace what we can show live.'
    } else if (char.id === 'noah') {
      comment =
        teamMorale >= 65 && timeRemaining >= 15
          ? 'Solid operational rhythm — clear owners, realistic pacing, and time left to breathe before presenting.'
          : 'We got it done, though building in a small rehearsal buffer and keeping morale steady will pay off on longer sprints.'
    } else {
      comment = 'Good progress navigating shifting priorities across the team.'
    }

    return {
      characterId: char.id,
      name: char.name,
      role: char.role,
      accent: char.accent,
      trustScore: trust,
      mood: cs?.mood ?? char.initialMood,
      comment,
    }
  })

  return {
    outcomeTitle,
    outcomeTier,
    outcomeSummary,
    finalMetrics: state.metrics,
    difficulty: state.difficulty,
    skills,
    decisionRecap: state.decisions,
    strengths,
    areasToImprove,
    teammateFeedback,
    recommendations: [
      {
        id: 'startup-under-pressure',
        title: 'Replay Startup Under Pressure',
        category: 'Business & Entrepreneurship',
        reason:
          state.difficulty === 'advanced'
            ? 'Test an alternative strategy (e.g., hold scope vs. phased negotiation) and compare your rubric.'
            : 'Try a higher difficulty level with tighter deadlines and fewer hints.',
        availableNow: true,
      },
      {
        id: 'hospital-critical-day',
        title: 'Hospital on a Critical Day',
        category: 'Healthcare & Operations',
        reason: 'Builds calm triage and rapid cross-functional handoffs under rolling uncertainty.',
        availableNow: false,
      },
      {
        id: 'the-event-crisis',
        title: 'The Event Crisis',
        category: 'Events & Management',
        reason: 'Sharpens live adaptation when vendor schedules and guest expectations collide.',
        availableNow: false,
      },
      {
        id: 'the-difficult-conversation',
        title: 'The Difficult Conversation',
        category: 'Communication & Workplace',
        reason: 'Deepens direct candor, active listening, and trust repair inside teams.',
        availableNow: false,
      },
    ],
    engineModeLabel,
  }
}
