import type {
  CharacterState,
  DecisionChoice,
  DecisionRecord,
  DifficultyLevel,
  EventLogEntry,
  ScenarioConfig,
  ScenarioStage,
  SimulationState,
  SkillKey,
} from './types'
import { matchFreeTextToChoice } from './aiProvider'

function clampMetric(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)))
}

export function formatClock(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes))
  const h = Math.floor(safe / 60)
  const m = safe % 60
  return h > 0 ? `${h}h ${m.toString().padStart(2, '0')}m` : `${m}m`
}

export function getStage(scenario: ScenarioConfig, stageId: string): ScenarioStage {
  return scenario.stages.find((s) => s.id === stageId) ?? scenario.stages[0]
}

export function createInitialSimulationState(
  scenario: ScenarioConfig,
  difficulty: DifficultyLevel
): SimulationState {
  const diff = scenario.difficulties[difficulty]

  const characterStates: Record<string, CharacterState> = {}
  for (const char of scenario.characters) {
    characterStates[char.id] = {
      id: char.id,
      mood: char.initialMood,
      trust: char.initialTrust,
      lastLine: char.greeting,
      interactionCount: 0,
    }
  }

  return {
    scenarioId: scenario.id,
    difficulty,
    phase: 'briefing',
    currentStageId: scenario.initialStageId,
    metrics: {
      timeRemaining: diff.timeMinutes,
      maxTime: diff.timeMinutes,
      budget: diff.startingBudget,
      maxBudget: diff.startingBudget,
      clientTrust: diff.startingClientTrust,
      teamMorale: diff.startingTeamMorale,
      quality: diff.startingQuality,
    },
    characterStates,
    flags: [],
    skillPoints: {
      leadership: 0,
      communication: 0,
      teamwork: 0,
      adaptability: 0,
      decisionMaking: 0,
    },
    completedObjectiveIds: [],
    decisions: [],
    eventLog: [
      {
        id: 'evt-init',
        timestamp: formatClock(diff.timeMinutes),
        stageLabel: 'Briefing',
        title: 'Incoming Urgent Brief',
        detail: scenario.initialAlert,
        kind: 'alert',
      },
    ],
    chatHistory: scenario.characters.map((char) => ({
      id: `chat-init-${char.id}`,
      characterId: char.id,
      sender: 'character',
      senderName: char.name,
      text: char.greeting,
      timestamp: formatClock(diff.timeMinutes),
      source: 'scripted',
    })),
    activeCharacterId: scenario.characters[0]?.id ?? '',
    consultedCharacterIds: [],
    pendingConsequence: null,
    stepCounter: 1,
  }
}

function updateObjectives(
  scenario: ScenarioConfig,
  state: SimulationState
): string[] {
  const completed = new Set(state.completedObjectiveIds)

  for (const obj of scenario.objectives) {
    if (obj.type === 'consult') {
      if (state.consultedCharacterIds.length >= (obj.requiredCount ?? 2)) {
        completed.add(obj.id)
      }
    } else if (obj.type === 'decision') {
      if (obj.stageId && state.decisions.some((d) => d.stageId === obj.stageId)) {
        completed.add(obj.id)
      } else if (!obj.stageId && state.decisions.length >= (obj.requiredCount ?? 1)) {
        completed.add(obj.id)
      }
    } else if (obj.type === 'metric') {
      if (state.metrics.teamMorale >= 60 && state.metrics.quality >= 60) {
        completed.add(obj.id)
      }
    } else if (obj.type === 'complete') {
      if (state.phase === 'completed') {
        completed.add(obj.id)
      }
    }
  }

  return Array.from(completed)
}

function formatDeltaList(
  timeDelta: number,
  budgetDelta: number,
  clientTrustDelta: number,
  teamMoraleDelta: number,
  qualityDelta: number
): string[] {
  const list: string[] = []
  if (timeDelta !== 0) list.push(`${timeDelta > 0 ? '+' : ''}${timeDelta}m time`)
  if (budgetDelta !== 0) {
    list.push(`${budgetDelta > 0 ? '+' : '-'}$${Math.abs(budgetDelta).toLocaleString()}`)
  }
  if (clientTrustDelta !== 0) {
    list.push(`${clientTrustDelta > 0 ? '+' : ''}${clientTrustDelta} trust`)
  }
  if (teamMoraleDelta !== 0) {
    list.push(`${teamMoraleDelta > 0 ? '+' : ''}${teamMoraleDelta} morale`)
  }
  if (qualityDelta !== 0) {
    list.push(`${qualityDelta > 0 ? '+' : ''}${qualityDelta} quality`)
  }
  return list
}

export function applyDecisionChoice(
  scenario: ScenarioConfig,
  state: SimulationState,
  choice: DecisionChoice,
  options?: { isFreeText?: boolean; playerText?: string }
): SimulationState {
  const diff = scenario.difficulties[state.difficulty]
  const stage = getStage(scenario, state.currentStageId)
  const scaleNeg = (v: number) => (v < 0 ? Math.round(v * diff.penaltyMultiplier) : v)

  const timeDelta = scaleNeg(choice.effects.timeDelta ?? 0)
  const budgetDelta = scaleNeg(choice.effects.budgetDelta ?? 0)
  const clientTrustDelta = scaleNeg(choice.effects.clientTrustDelta ?? 0)
  const teamMoraleDelta = scaleNeg(choice.effects.teamMoraleDelta ?? 0)
  const qualityDelta = scaleNeg(choice.effects.qualityDelta ?? 0)

  const nextMetrics = {
    ...state.metrics,
    timeRemaining: Math.max(0, state.metrics.timeRemaining + timeDelta),
    budget: Math.max(0, state.metrics.budget + budgetDelta),
    clientTrust: clampMetric(state.metrics.clientTrust + clientTrustDelta),
    teamMorale: clampMetric(state.metrics.teamMorale + teamMoraleDelta),
    quality: clampMetric(state.metrics.quality + qualityDelta),
  }

  const nextSkillPoints = { ...state.skillPoints }
  if (choice.effects.skills) {
    for (const [k, v] of Object.entries(choice.effects.skills) as [SkillKey, number][]) {
      nextSkillPoints[k] = (nextSkillPoints[k] ?? 0) + v
    }
  }
  if (options?.isFreeText && options.playerText && options.playerText.trim().length >= 16) {
    nextSkillPoints.communication += 6
    nextSkillPoints.leadership += 4
  }

  const nextCharacterStates = { ...state.characterStates }
  for (const [charId, mood] of Object.entries(choice.effects.characterMoods ?? {})) {
    if (nextCharacterStates[charId]) {
      nextCharacterStates[charId] = { ...nextCharacterStates[charId], mood }
    }
  }
  for (const [charId, delta] of Object.entries(choice.effects.characterTrust ?? {})) {
    if (nextCharacterStates[charId]) {
      nextCharacterStates[charId] = {
        ...nextCharacterStates[charId],
        trust: clampMetric(nextCharacterStates[charId].trust + delta),
      }
    }
  }

  const nextChat = [...state.chatHistory]
  const timestamp = formatClock(nextMetrics.timeRemaining)
  for (const reaction of choice.teamReactions) {
    const charMeta = scenario.characters.find((c) => c.id === reaction.characterId)
    if (charMeta && nextCharacterStates[reaction.characterId]) {
      nextCharacterStates[reaction.characterId] = {
        ...nextCharacterStates[reaction.characterId],
        lastLine: reaction.line,
      }
      nextChat.push({
        id: `chat-react-${state.stepCounter}-${reaction.characterId}`,
        characterId: reaction.characterId,
        sender: 'character',
        senderName: charMeta.name,
        text: reaction.line,
        timestamp,
        source: 'scripted',
      })
    }
  }

  const deltas = formatDeltaList(
    timeDelta,
    budgetDelta,
    clientTrustDelta,
    teamMoraleDelta,
    qualityDelta
  )

  const record: DecisionRecord = {
    stageId: stage.id,
    stageTitle: stage.title,
    choiceId: choice.id,
    choiceLabel: choice.label,
    isFreeText: Boolean(options?.isFreeText),
    playerText: options?.playerText,
    consequenceTitle: choice.consequenceTitle,
    consequenceSummary: choice.consequenceSummary,
    deltas,
    timestamp,
  }

  const newLogEntry: EventLogEntry = {
    id: `evt-dec-${state.stepCounter}`,
    timestamp,
    stageLabel: stage.label,
    title: options?.isFreeText ? `Custom Call → ${choice.label}` : choice.label,
    detail: choice.consequenceSummary,
    kind: 'decision',
    deltas,
  }

  const nextFlags = Array.from(
    new Set([...state.flags, ...(choice.effects.addFlags ?? [])])
  )

  const updatedState: SimulationState = {
    ...state,
    metrics: nextMetrics,
    characterStates: nextCharacterStates,
    flags: nextFlags,
    skillPoints: nextSkillPoints,
    decisions: [...state.decisions, record],
    eventLog: [newLogEntry, ...state.eventLog],
    chatHistory: nextChat,
    pendingConsequence: record,
    stepCounter: state.stepCounter + 1,
  }

  updatedState.completedObjectiveIds = updateObjectives(scenario, updatedState)
  return updatedState
}

export function applyFreeTextDecision(
  scenario: ScenarioConfig,
  state: SimulationState,
  playerText: string
): SimulationState {
  const stage = getStage(scenario, state.currentStageId)
  const matched = matchFreeTextToChoice(playerText, stage.choices)
  return applyDecisionChoice(scenario, state, matched, {
    isFreeText: true,
    playerText: playerText.trim(),
  })
}

export function advanceAfterConsequence(
  scenario: ScenarioConfig,
  state: SimulationState
): SimulationState {
  const stage = getStage(scenario, state.currentStageId)
  const lastDecision = state.decisions[state.decisions.length - 1]
  const chosenObj = stage.choices.find((c) => c.id === lastDecision?.choiceId)
  const nextStageId = chosenObj?.nextStageId ?? stage.defaultNextStageId

  if (!nextStageId || state.metrics.timeRemaining <= 0) {
    const completedState: SimulationState = {
      ...state,
      phase: 'completed',
      pendingConsequence: null,
      eventLog: [
        {
          id: `evt-end-${state.stepCounter}`,
          timestamp: formatClock(state.metrics.timeRemaining),
          stageLabel: 'Complete',
          title: 'Simulation Complete',
          detail: 'Executive review concluded. Your Growth Report is ready.',
          kind: 'outcome',
        },
        ...state.eventLog,
      ],
      stepCounter: state.stepCounter + 1,
    }
    completedState.completedObjectiveIds = updateObjectives(scenario, completedState)
    return completedState
  }

  const nextStage = getStage(scenario, nextStageId)
  const nextLog = nextStage.incomingAlert
    ? [
        {
          id: `evt-alert-${nextStage.id}-${state.stepCounter}`,
          timestamp: formatClock(state.metrics.timeRemaining),
          stageLabel: nextStage.label,
          title: `${nextStage.incomingAlert.sender} (${nextStage.incomingAlert.channel})`,
          detail: nextStage.incomingAlert.message,
          kind: 'alert' as const,
        },
        ...state.eventLog,
      ]
    : state.eventLog

  return {
    ...state,
    currentStageId: nextStageId,
    pendingConsequence: null,
    eventLog: nextLog,
    stepCounter: state.stepCounter + 1,
  }
}

export function recordCharacterExchange(
  scenario: ScenarioConfig,
  state: SimulationState,
  characterId: string,
  playerText: string,
  replyText: string,
  mood: CharacterState['mood'],
  trustDelta: number,
  source: 'scripted' | 'ai'
): SimulationState {
  const charMeta = scenario.characters.find((c) => c.id === characterId)
  if (!charMeta) return state
  const timestamp = formatClock(state.metrics.timeRemaining)
  const prev = state.characterStates[characterId]

  const updatedState: SimulationState = {
    ...state,
    consultedCharacterIds: Array.from(
      new Set([...state.consultedCharacterIds, characterId])
    ),
    characterStates: {
      ...state.characterStates,
      [characterId]: {
        ...prev,
        mood,
        trust: clampMetric((prev?.trust ?? charMeta.initialTrust) + trustDelta),
        lastLine: replyText,
        interactionCount: (prev?.interactionCount ?? 0) + 1,
      },
    },
    chatHistory: [
      ...state.chatHistory,
      {
        id: `chat-p-${state.stepCounter}-${Date.now()}`,
        characterId,
        sender: 'player',
        senderName: 'You',
        text: playerText,
        timestamp,
        source: 'player',
      },
      {
        id: `chat-c-${state.stepCounter}-${Date.now() + 1}`,
        characterId,
        sender: 'character',
        senderName: charMeta.name,
        text: replyText,
        timestamp,
        source,
      },
    ],
    eventLog: [
      {
        id: `evt-chat-${state.stepCounter}`,
        timestamp,
        stageLabel: getStage(scenario, state.currentStageId).label,
        title: `Checked in with ${charMeta.name.split(' ')[0]}`,
        detail: `${charMeta.role} shared updated perspective.`,
        kind: 'team',
      },
      ...state.eventLog,
    ],
    stepCounter: state.stepCounter + 1,
  }

  updatedState.completedObjectiveIds = updateObjectives(scenario, updatedState)
  return updatedState
}
