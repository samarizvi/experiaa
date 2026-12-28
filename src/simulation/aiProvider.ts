import type {
  CharacterMood,
  DecisionChoice,
  DecisionClassificationRequest,
  DecisionClassificationResponse,
  ProviderHealth,
  ProviderReplyRequest,
  ProviderReplyResponse,
  SimulationAIProvider,
} from './types'

const VALID_MOODS: Set<string> = new Set([
  'calm',
  'focused',
  'concerned',
  'frustrated',
  'encouraged',
])

/**
 * Deterministic scripted fallback provider.
 * Works offline and whenever the secure Gemini backend is unavailable.
 */
export function createScriptedFallbackProvider(): SimulationAIProvider {
  return {
    id: 'experia-scripted-v1',
    mode: 'scripted',
    label: 'Scripted fallback (offline / no backend)',
    async respondToCharacter({
      state,
      character,
      playerMessage,
    }: ProviderReplyRequest): Promise<ProviderReplyResponse> {
      const msg = playerMessage.toLowerCase()
      const hasFlag = (f: string) => state.flags.includes(f)
      const timeLeft = state.metrics.timeRemaining
      const budgetLeft = state.metrics.budget
      const lastDecision = state.decisions[state.decisions.length - 1]
      const askedAboutRisk = /risk|bug|break|stable|quality|test|qa/.test(msg)
      const askedAboutTime = /time|deadline|hour|minute|fast|schedule|late/.test(msg)
      const askedAboutClient = /client|board|expect|pitch|demo|scope|negotiate|phased/.test(msg)
      const askedAboutBudget = /budget|cost|money|resource|contractor|overtime|spend/.test(msg)
      const askedAboutTeam = /team|morale|feel|agree|disagree|conflict|burnout|stress/.test(msg)
      const empatheticTone = /thank|appreciate|hear you|fair|understand|help|support|together/.test(msg)

      let mood: CharacterMood =
        state.characterStates[character.id]?.mood ?? character.initialMood
      const trustDelta = empatheticTone ? 4 : 1
      let text = ''

      if (character.id === 'arjun') {
        if (askedAboutRisk || askedAboutClient) {
          if (hasFlag('accepted_all_scope')) {
            text = `Right now we are carrying extra surface area from accepting every change. With ${timeLeft} min left, if we don't freeze secondary flows immediately, the live board demo risks a visible error.`
            mood = 'concerned'
          } else if (hasFlag('held_original_scope')) {
            text = `Holding the original build gave us clean margins. I can add a crisp mock preview of the client's new request so the board sees momentum without touching stable code.`
            mood = 'encouraged'
          } else {
            text = `From an engineering standpoint, one focused change is doable inside ${timeLeft} min if we lock the schema now and protect 15 minutes for smoke testing.`
            mood = 'focused'
          }
        } else if (askedAboutTime) {
          text = `At ${timeLeft} min remaining, my hard cutoff for code changes is 20 minutes before the call. Anything after that goes straight onto the post-launch list.`
        } else if (askedAboutBudget) {
          text = `Budget at $${budgetLeft.toLocaleString()} could cover a short QA helper, though coordinating someone new takes 20 minutes we barely have.`
        } else if (askedAboutTeam) {
          text = `Elena and I want the same win — we just disagree on how much risk to hide behind optimism. ${lastDecision ? `After "${lastDecision.choiceLabel}", I need clarity on what is actually frozen.` : 'Give us one crisp boundary and I will execute.'}`
        } else {
          text = `Here is my honest read: prioritize stability on the core workflow first. If the team agrees on one priority in the next five minutes, I can deliver something reliable.`
        }
      } else if (character.id === 'elena') {
        if (askedAboutClient || askedAboutRisk) {
          if (hasFlag('held_original_scope')) {
            text = `The client respects honesty, but if we show zero movement on their new brief, they will feel unheard before the board. Pair our stable build with a clear roadmap slide.`
            mood = 'concerned'
          } else if (hasFlag('accepted_all_scope')) {
            text = `They loved hearing "yes" — which means expectations are high right now. If we have to cut anything, tell me immediately so I can reframe it calmly.`
            mood = 'focused'
          } else {
            text = `The board cares about visible progress and confidence, not checking every checkbox. Lead with the outcome they asked for and frame phase two clearly.`
            mood = 'encouraged'
          }
        } else if (askedAboutTime) {
          text = `With ${timeLeft} min on the clock, we should draft the client recap email before the demo starts — not five minutes after.`
        } else if (askedAboutBudget) {
          text = `Spending a slice of the $${budgetLeft.toLocaleString()} buffer on polished visual assets or quick help is worth it if it lifts board confidence.`
        } else if (askedAboutTeam) {
          text = `I push hard because I know what happens on executive calls when we sound hesitant. I'm glad to meet Arjun halfway if we give the client a strong story.`
        } else {
          text = `Keep the client grounded in what we *can* prove live today. A confident, concise narrative buys us way more trust than promising everything.`
        }
      } else if (character.id === 'noah') {
        if (askedAboutTime || askedAboutBudget) {
          text = `Snapshot from ops: ${timeLeft} min left and $${budgetLeft.toLocaleString()} in buffer. Protect at least 15 minutes at the end for a full run-through so we don't stumble live.`
          mood = timeLeft < 50 ? 'concerned' : 'focused'
        } else if (askedAboutTeam) {
          text = `Morale is currently ${state.metrics.teamMorale}/100. People handle tight deadlines well when ownership is unmistakable — ambiguity drains energy faster than work.`
          mood = state.metrics.teamMorale >= 65 ? 'encouraged' : 'concerned'
        } else if (askedAboutClient || askedAboutRisk) {
          text = hasFlag('brought_contractor')
            ? `Bringing outside help cost budget, so I am tracking handoffs tightly to make sure it actually saves us time.`
            : `Whichever scope you pick, assign one owner per deliverable right now. Unowned tasks are what sink final-hour launches.`
        } else {
          text = `My checklist is simple: lock scope, assign owners, reserve a buffer for rehearsal, and track every trade-off so the client sees our discipline.`
        }
      } else {
        text = `Good check-in. Based on our current state (${timeLeft} min left, client trust ${state.metrics.clientTrust}/100), keeping priorities crystal clear is our strongest move.`
      }

      if (empatheticTone) {
        text += ' Appreciate you checking in before deciding.'
        mood = mood === 'concerned' ? 'focused' : 'encouraged'
      }

      return {
        text,
        mood,
        trustDelta,
        source: 'scripted',
      }
    },
    async classifyFreeTextDecision({
      stage,
      playerText,
    }: DecisionClassificationRequest): Promise<DecisionClassificationResponse> {
      const result = scoreFreeTextChoice(playerText, stage.choices)
      if (!result.choice || result.score < 2) {
        return {
          matchedChoiceId: null,
          confidence: Math.min(result.score / 4, 0.35),
          explanation: 'Scripted matcher could not confidently map your wording.',
          needsClarification: true,
          clarificationQuestion:
            'Could you clarify your intent — for example, negotiating a phased scope, pushing faster, or protecting stability?',
          source: 'scripted',
        }
      }
      return {
        matchedChoiceId: result.choice.id,
        confidence: Math.min(0.45 + result.score * 0.1, 0.85),
        explanation: `Matched keywords for "${result.choice.label}".`,
        needsClarification: false,
        clarificationQuestion: '',
        source: 'scripted',
      }
    },
  }
}

function scoreFreeTextChoice(
  text: string,
  choices: DecisionChoice[]
): { choice: DecisionChoice | null; score: number } {
  const normalized = text.toLowerCase()
  let bestChoice: DecisionChoice | null = null
  let bestScore = 0

  for (const choice of choices) {
    let score = 0
    for (const kw of choice.intentKeywords) {
      if (normalized.includes(kw.toLowerCase())) score += 2
    }
    for (const w of choice.label.toLowerCase().split(/\s+/)) {
      if (w.length > 3 && normalized.includes(w)) score += 1
    }
    if (score > bestScore) {
      bestScore = score
      bestChoice = choice
    }
  }

  return { choice: bestChoice, score: bestScore }
}

/**
 * Legacy helper kept for engine compatibility.
 */
export function matchFreeTextToChoice(
  text: string,
  choices: DecisionChoice[]
): DecisionChoice {
  return scoreFreeTextChoice(text, choices).choice ?? choices[0]
}

/**
 * Primary provider that calls our secure backend Gemini proxy (`/api/*`)
 * and gracefully falls back to the deterministic scripted provider if
 * the server is offline, unconfigured, rate-limited, or returns invalid output.
 */
export function createGeminiWithFallbackProvider(): SimulationAIProvider {
  const fallback = createScriptedFallbackProvider()

  return {
    id: 'experia-gemini-proxy-v1',
    mode: 'ai',
    label: 'Gemini AI via secure backend (with scripted fallback)',

    async checkHealth(): Promise<ProviderHealth> {
      try {
        const res = await fetch('/api/health', { method: 'GET' })
        if (!res.ok) return { reachable: false, aiConfigured: false, model: null }
        const data = await res.json()
        return {
          reachable: Boolean(data?.ok),
          aiConfigured: Boolean(data?.aiConfigured),
          model: typeof data?.model === 'string' ? data.model : null,
        }
      } catch {
        return { reachable: false, aiConfigured: false, model: null }
      }
    },

    async respondToCharacter(
      request: ProviderReplyRequest
    ): Promise<ProviderReplyResponse> {
      const { scenario, state, character, playerMessage } = request
      const stage =
        scenario.stages.find((s) => s.id === state.currentStageId) ??
        scenario.stages[0]

      const payload = {
        scenario: { title: scenario.title, role: scenario.role },
        stage: { label: stage.label, title: stage.title, brief: stage.brief },
        character: {
          id: character.id,
          name: character.name,
          role: character.role,
          personality: character.personality,
          responsibilities: character.responsibilities,
          currentMood: state.characterStates[character.id]?.mood ?? character.initialMood,
        },
        metrics: state.metrics,
        flags: state.flags,
        objectives: scenario.objectives.map((o) => ({
          label: o.label,
          done: state.completedObjectiveIds.includes(o.id),
        })),
        recentDecisions: state.decisions.slice(-4).map((d) => ({
          stageTitle: d.stageTitle,
          choiceLabel: d.choiceLabel,
          consequenceTitle: d.consequenceTitle,
        })),
        history: state.chatHistory
          .filter((m) => m.characterId === character.id)
          .slice(-8)
          .map((m) => ({ senderName: m.senderName, text: m.text })),
        playerMessage,
      }

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        const data = await res.json().catch(() => null)
        if (!res.ok || !data?.ok || typeof data?.text !== 'string' || !data.text.trim()) {
          const reason =
            data?.error === 'GEMINI_NOT_CONFIGURED'
              ? 'GEMINI_API_KEY not configured on server'
              : data?.error === 'RATE_LIMITED'
              ? 'Rate limit reached — please wait a moment'
              : `Backend unavailable (${data?.error || res.status})`
          const fb = await fallback.respondToCharacter(request)
          return { ...fb, fallbackReason: reason }
        }

        const safeMood: CharacterMood = VALID_MOODS.has(data.mood)
          ? data.mood
          : state.characterStates[character.id]?.mood ?? character.initialMood
        const safeTrust =
          typeof data.trustDelta === 'number' && Number.isFinite(data.trustDelta)
            ? Math.max(-4, Math.min(5, Math.round(data.trustDelta)))
            : 0

        return {
          text: data.text.trim(),
          mood: safeMood,
          trustDelta: safeTrust,
          source: 'ai',
        }
      } catch {
        const fb = await fallback.respondToCharacter(request)
        return {
          ...fb,
          fallbackReason: 'Could not reach backend API server',
        }
      }
    },

    async classifyFreeTextDecision(
      request: DecisionClassificationRequest
    ): Promise<DecisionClassificationResponse> {
      const { stage, playerText } = request
      const validIds = new Set(stage.choices.map((c) => c.id))

      try {
        const res = await fetch('/api/classify-decision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stage: { title: stage.title, brief: stage.brief },
            choices: stage.choices.map((c) => ({
              id: c.id,
              label: c.label,
              summary: c.summary,
            })),
            playerText,
          }),
        })

        const data = await res.json().catch(() => null)
        if (!res.ok || !data?.ok) {
          const fb = await fallback.classifyFreeTextDecision!(request)
          return {
            ...fb,
            fallbackReason:
              data?.error === 'GEMINI_NOT_CONFIGURED'
                ? 'GEMINI_API_KEY not configured on server'
                : `Backend unavailable (${data?.error || res.status})`,
          }
        }

        const matchedId =
          typeof data.matchedChoiceId === 'string' && validIds.has(data.matchedChoiceId)
            ? data.matchedChoiceId
            : null

        return {
          matchedChoiceId: data.needsClarification ? null : matchedId,
          confidence:
            typeof data.confidence === 'number' && Number.isFinite(data.confidence)
              ? Math.max(0, Math.min(1, data.confidence))
              : 0,
          explanation: typeof data.explanation === 'string' ? data.explanation : '',
          needsClarification: Boolean(data.needsClarification) || !matchedId,
          clarificationQuestion:
            typeof data.clarificationQuestion === 'string' &&
            data.clarificationQuestion.trim()
              ? data.clarificationQuestion
              : 'Could you clarify which direction you want the team to take?',
          source: 'ai',
        }
      } catch {
        const fb = await fallback.classifyFreeTextDecision!(request)
        return {
          ...fb,
          fallbackReason: 'Could not reach backend API server',
        }
      }
    },
  }
}
