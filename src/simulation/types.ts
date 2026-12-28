export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

export type SkillKey =
  | 'leadership'
  | 'communication'
  | 'teamwork'
  | 'adaptability'
  | 'decisionMaking'

export type MetricKey =
  | 'timeRemaining'
  | 'budget'
  | 'clientTrust'
  | 'teamMorale'
  | 'quality'

export type CharacterMood = 'calm' | 'focused' | 'concerned' | 'frustrated' | 'encouraged'

export interface DifficultyConfig {
  id: DifficultyLevel
  label: string
  tagline: string
  description: string
  timeMinutes: number
  startingBudget: number
  startingClientTrust: number
  startingTeamMorale: number
  startingQuality: number
  penaltyMultiplier: number
  showHints: boolean
}

export interface SimulationCharacter {
  id: string
  name: string
  role: string
  archetype: string
  accent: string
  initials: string
  personality: string
  focus: string
  responsibilities: string[]
  initialMood: CharacterMood
  initialTrust: number
  greeting: string
  quickPrompts: string[]
  disagreementNote: string
}

export interface CharacterState {
  id: string
  mood: CharacterMood
  trust: number
  lastLine: string
  interactionCount: number
}

export interface DecisionEffects {
  timeDelta?: number
  budgetDelta?: number
  clientTrustDelta?: number
  teamMoraleDelta?: number
  qualityDelta?: number
  skills?: Partial<Record<SkillKey, number>>
  characterMoods?: Record<string, CharacterMood>
  characterTrust?: Record<string, number>
  addFlags?: string[]
}

export interface DecisionChoice {
  id: string
  label: string
  tag: string
  summary: string
  tradeOffHint: string
  intentKeywords: string[]
  effects: DecisionEffects
  consequenceTitle: string
  consequenceSummary: string
  teamReactions: {
    characterId: string
    line: string
  }[]
  nextStageId?: string
}

export interface ScenarioStage {
  id: string
  index: number
  label: string
  title: string
  timeContext: string
  brief: string
  incomingAlert?: {
    sender: string
    channel: string
    message: string
    severity: 'info' | 'warning' | 'urgent'
  }
  hint?: string
  dynamicBriefByFlag?: {
    flag: string
    note: string
  }[]
  choices: DecisionChoice[]
  defaultNextStageId?: string
}

export interface MissionObjective {
  id: string
  label: string
  detail: string
  type: 'consult' | 'decision' | 'metric' | 'complete'
  requiredCount?: number
  stageId?: string
}

export interface ScenarioConfig {
  id: string
  title: string
  subtitle: string
  category: string
  role: string
  durationLabel: string
  situation: string
  previewImageKey: 'business' | 'healthcare' | 'events' | 'communication'
  characters: SimulationCharacter[]
  difficulties: Record<DifficultyLevel, DifficultyConfig>
  objectives: MissionObjective[]
  stages: ScenarioStage[]
  initialStageId: string
  initialAlert: string
}

export interface SimulationMetrics {
  timeRemaining: number
  maxTime: number
  budget: number
  maxBudget: number
  clientTrust: number
  teamMorale: number
  quality: number
}

export interface EventLogEntry {
  id: string
  timestamp: string
  stageLabel: string
  title: string
  detail: string
  kind: 'alert' | 'decision' | 'team' | 'system' | 'outcome'
  deltas?: string[]
}

export interface ChatMessage {
  id: string
  characterId: string
  sender: 'player' | 'character'
  senderName: string
  text: string
  timestamp: string
  source: 'player' | 'scripted' | 'ai'
}

export interface DecisionRecord {
  stageId: string
  stageTitle: string
  choiceId: string
  choiceLabel: string
  isFreeText: boolean
  playerText?: string
  consequenceTitle: string
  consequenceSummary: string
  deltas: string[]
  timestamp: string
}

export interface SimulationState {
  scenarioId: string
  difficulty: DifficultyLevel
  phase: 'briefing' | 'active' | 'completed'
  currentStageId: string
  metrics: SimulationMetrics
  characterStates: Record<string, CharacterState>
  flags: string[]
  skillPoints: Record<SkillKey, number>
  completedObjectiveIds: string[]
  decisions: DecisionRecord[]
  eventLog: EventLogEntry[]
  chatHistory: ChatMessage[]
  activeCharacterId: string
  consultedCharacterIds: string[]
  pendingConsequence: DecisionRecord | null
  stepCounter: number
}

export interface SkillAssessment {
  key: SkillKey
  label: string
  score: number
  tier: 'Strong' | 'Developing' | 'Emerging'
  evidence: string[]
  summary: string
}

export interface TeammateFeedback {
  characterId: string
  name: string
  role: string
  accent: string
  trustScore: number
  mood: CharacterMood
  comment: string
}

export interface GrowthReport {
  outcomeTitle: string
  outcomeTier: 'strong' | 'balanced' | 'strained' | 'critical'
  outcomeSummary: string
  finalMetrics: SimulationMetrics
  difficulty: DifficultyLevel
  skills: SkillAssessment[]
  decisionRecap: DecisionRecord[]
  strengths: string[]
  areasToImprove: string[]
  teammateFeedback: TeammateFeedback[]
  recommendations: {
    id: string
    title: string
    category: string
    reason: string
    availableNow: boolean
  }[]
  engineModeLabel: string
}

export interface ProviderReplyRequest {
  scenario: ScenarioConfig
  state: SimulationState
  character: SimulationCharacter
  playerMessage: string
}

export interface ProviderReplyResponse {
  text: string
  mood: CharacterMood
  trustDelta: number
  source: 'scripted' | 'ai'
  fallbackReason?: string
}

export interface DecisionClassificationRequest {
  scenario: ScenarioConfig
  stage: ScenarioStage
  playerText: string
}

export interface DecisionClassificationResponse {
  matchedChoiceId: string | null
  confidence: number
  explanation: string
  needsClarification: boolean
  clarificationQuestion: string
  source: 'scripted' | 'ai'
  fallbackReason?: string
}

export interface ProviderHealth {
  reachable: boolean
  aiConfigured: boolean
  model: string | null
}

export interface SimulationAIProvider {
  id: string
  mode: 'scripted' | 'ai'
  label: string
  checkHealth?: () => Promise<ProviderHealth>
  respondToCharacter: (request: ProviderReplyRequest) => Promise<ProviderReplyResponse>
  classifyFreeTextDecision?: (
    request: DecisionClassificationRequest
  ) => Promise<DecisionClassificationResponse>
}
