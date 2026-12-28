import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { getScenarioById } from '../simulation/scenarios'
import {
  advanceAfterConsequence,
  applyDecisionChoice,
  createInitialSimulationState,
  formatClock,
  getStage,
  recordCharacterExchange,
} from '../simulation/engine'
import { createScriptedFallbackProvider } from '../simulation/aiProvider'
import { generateGrowthReport } from '../simulation/evaluator'
import type {
  CharacterMood,
  DifficultyLevel,
  SimulationState,
} from '../simulation/types'
import { SimulationBriefing } from '../components/simulation/SimulationBriefing'
import { GrowthReportView } from '../components/simulation/GrowthReportView'
import businessImg from '../assets/cat-business.jpg'

const MOOD_BADGE: Record<CharacterMood, { label: string; bg: string; text: string }> = {
  calm: { label: 'Calm', bg: '#E1ECE9', text: '#3F605A' },
  focused: { label: 'Focused', bg: '#E2E9F7', text: '#2449A5' },
  encouraged: { label: 'Encouraged', bg: '#FAF0CD', text: '#6D530E' },
  concerned: { label: 'Concerned', bg: '#F6E1DF', text: '#A93932' },
  frustrated: { label: 'Strained', bg: '#C84B43', text: '#F5EEDC' },
}

export function SimulationPage() {
  const { scenarioId } = useParams<{ scenarioId?: string }>()
  const navigate = useNavigate()
  const scenario = useMemo(() => getScenarioById(scenarioId), [scenarioId])
  const aiProvider = useMemo(() => createScriptedFallbackProvider(), [])

  const [difficulty, setDifficulty] = useState<DifficultyLevel>('intermediate')
  const [state, setState] = useState<SimulationState>(() =>
    createInitialSimulationState(scenario, 'intermediate')
  )
  const [rightTab, setRightTab] = useState<'chat' | 'events'>('chat')
  const [chatInput, setChatInput] = useState('')
  const [freeTextDecision, setFreeTextDecision] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const [isClassifying, setIsClassifying] = useState(false)
  const [clarification, setClarification] = useState<{
    question: string
  } | null>(null)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const hasMountedRef = useRef(false)

  const engineModeLabel = 'Scripted scenario engine'

  // Reset simulation state when navigating to a different scenario route
  useEffect(() => {
    setState((prev) =>
      prev.scenarioId === scenario.id
        ? prev
        : createInitialSimulationState(scenario, difficulty)
    )
  }, [scenario, difficulty])

  // Reset window scroll to top on every screen/stage transition inside the simulation.
  // Skips initial mount so ScrollToTop can handle route-level PUSH/REPLACE vs POP behavior.
  // Does NOT run on chat, character switching, tabs, or inline decision selection.
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [state.phase, state.currentStageId, scenario.id])

  const handleDifficultyChange = (next: DifficultyLevel) => {
    setDifficulty(next)
    setState(createInitialSimulationState(scenario, next))
  }

  const handleStart = () => {
    setState((prev) => ({ ...prev, phase: 'active' }))
  }

  const handleReplay = () => {
    setState({
      ...createInitialSimulationState(scenario, difficulty),
      phase: 'briefing',
    })
    setChatInput('')
    setFreeTextDecision('')
    setClarification(null)
    setRightTab('chat')
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  const handleSendChat = async (textOverride?: string) => {
    const text = (textOverride ?? chatInput).trim()
    if (!text || isReplying) return
    const charMeta =
      scenario.characters.find((c) => c.id === state.activeCharacterId) ??
      scenario.characters[0]
    if (!charMeta) return

    setChatInput('')
    setIsReplying(true)
    try {
      const reply = await aiProvider.respondToCharacter({
        scenario,
        state,
        character: charMeta,
        playerMessage: text,
      })
      setState((prev) =>
        recordCharacterExchange(
          scenario,
          prev,
          charMeta.id,
          text,
          reply.text,
          reply.mood,
          reply.trustDelta,
          reply.source
        )
      )
    } finally {
      setIsReplying(false)
    }
  }

  const handleFreeTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = freeTextDecision.trim()
    if (!trimmed || state.pendingConsequence || isClassifying) return
    const stage = getStage(scenario, state.currentStageId)

    setClarification(null)
    setIsClassifying(true)
    try {
      const classification = await aiProvider.classifyFreeTextDecision!({
        scenario,
        stage,
        playerText: trimmed,
      })

      if (classification.needsClarification || !classification.matchedChoiceId) {
        setClarification({
          question: classification.clarificationQuestion,
        })
        return
      }

      const matched = stage.choices.find(
        (c) => c.id === classification.matchedChoiceId
      )
      if (!matched) {
        setClarification({
          question:
            'Could you clarify which action you want the team to take for this stage?',
        })
        return
      }

      setState((prev) =>
        applyDecisionChoice(scenario, prev, matched, {
          isFreeText: true,
          playerText: trimmed,
        })
      )
      setFreeTextDecision('')
    } finally {
      setIsClassifying(false)
    }
  }

  // Briefing Phase
  if (state.phase === 'briefing') {
    return (
      <SimulationBriefing
        scenario={scenario}
        difficulty={difficulty}
        onSelectDifficulty={handleDifficultyChange}
        onStart={handleStart}
        engineModeLabel={engineModeLabel}
      />
    )
  }

  // Growth Report Phase
  if (state.phase === 'completed') {
    const report = generateGrowthReport(scenario, state, engineModeLabel)
    return (
      <GrowthReportView
        report={report}
        scenarioTitle={scenario.title}
        onReplay={handleReplay}
      />
    )
  }

  const currentStage = getStage(scenario, state.currentStageId)
  const diffConfig = scenario.difficulties[state.difficulty]
  const activeChar =
    scenario.characters.find((c) => c.id === state.activeCharacterId) ??
    scenario.characters[0]
  const activeCharMessages = state.chatHistory.filter(
    (m) => m.characterId === activeChar.id
  )
  const dynamicNotes = (currentStage.dynamicBriefByFlag ?? []).filter((d) =>
    state.flags.includes(d.flag)
  )
  const progressPct = Math.round(
    (state.completedObjectiveIds.length / Math.max(scenario.objectives.length, 1)) * 100
  )

  return (
    <div className="min-h-screen bg-cream text-espresso flex flex-col">
      {/* Top command bar */}
      <header className="sticky top-0 z-30 border-b border-espresso/12 bg-cream/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setShowExitConfirm(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-espresso/14 px-3 py-1.5 text-xs font-semibold text-espresso hover:border-cherry hover:text-cherry transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Exit
            </button>
            <div className="min-w-0">
              <p className="font-display text-sm font-extrabold text-espresso truncate">
                {scenario.title}
              </p>
              <p className="text-[11px] font-medium text-slate-warm truncate">
                {diffConfig.label} · {currentStage.label} of {scenario.stages.length}
              </p>
            </div>
          </div>

          {/* Live Resource & Status Metrics */}
          <div className="hidden lg:flex items-center gap-2">
            <MetricPill
              icon={<Clock className="h-3.5 w-3.5 text-cherry" />}
              label="Time"
              value={formatClock(state.metrics.timeRemaining)}
              warn={state.metrics.timeRemaining <= 35}
            />
            <MetricPill
              icon={<Coins className="h-3.5 w-3.5 text-cobalt" />}
              label="Budget"
              value={`$${state.metrics.budget.toLocaleString()}`}
              warn={state.metrics.budget < 1200}
            />
            <MetricPill
              icon={<Sparkles className="h-3.5 w-3.5 text-cobalt" />}
              label="Trust"
              value={`${state.metrics.clientTrust}`}
              warn={state.metrics.clientTrust < 48}
            />
            <MetricPill
              icon={<Users className="h-3.5 w-3.5 text-sage-deep" />}
              label="Morale"
              value={`${state.metrics.teamMorale}`}
              warn={state.metrics.teamMorale < 48}
            />
            <MetricPill
              icon={<ShieldCheck className="h-3.5 w-3.5 text-sage-deep" />}
              label="Quality"
              value={`${state.metrics.quality}`}
              warn={state.metrics.quality < 50}
            />
          </div>

          <button
            type="button"
            onClick={handleReplay}
            title="Restart scenario"
            className="inline-flex items-center gap-1.5 rounded-full border border-espresso/14 px-3 py-1.5 text-xs font-semibold text-espresso/80 hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>

        {/* Compact mobile metrics bar */}
        <div className="lg:hidden border-t border-espresso/8 px-4 py-2 flex items-center gap-3 overflow-x-auto text-[11px] font-semibold">
          <span className="shrink-0 text-cherry">
            Clock: {formatClock(state.metrics.timeRemaining)}
          </span>
          <span className="shrink-0 text-cobalt">
            ${state.metrics.budget.toLocaleString()}
          </span>
          <span className="shrink-0">Trust: {state.metrics.clientTrust}</span>
          <span className="shrink-0">Morale: {state.metrics.teamMorale}</span>
          <span className="shrink-0">Quality: {state.metrics.quality}</span>
        </div>
      </header>

      {/* Main 3-column command workspace */}
      <main className="flex-1 mx-auto w-full max-w-[90rem] px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN — Objectives & Team Panel */}
        <aside className="lg:col-span-3 space-y-4">
          {/* Mission Objectives */}
          <section className="rounded-2xl bg-cream-warm/75 border border-espresso/10 p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-espresso">
                Mission Objectives
              </h2>
              <span className="text-[11px] font-bold text-cobalt">{progressPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-espresso/10 overflow-hidden mb-3.5">
              <div
                className="h-full rounded-full bg-cobalt transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <ul className="space-y-2.5">
              {scenario.objectives.map((obj) => {
                const done = state.completedObjectiveIds.includes(obj.id)
                return (
                  <li key={obj.id} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        done ? 'text-sage-deep' : 'text-espresso/25'
                      }`}
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold leading-snug ${
                          done ? 'text-espresso/55 line-through' : 'text-espresso'
                        }`}
                      >
                        {obj.label}
                      </p>
                      {!done && (
                        <p className="text-[11px] text-slate-warm leading-snug mt-0.5">
                          {obj.detail}
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Team Panel */}
          <section className="rounded-2xl bg-cream-warm/75 border border-espresso/10 p-4">
            <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-espresso mb-3">
              Team Status
            </h2>
            <div className="space-y-2.5">
              {scenario.characters.map((char) => {
                const cs = state.characterStates[char.id]
                const mood = MOOD_BADGE[cs?.mood ?? char.initialMood]
                const active = state.activeCharacterId === char.id
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      setState((prev) => ({ ...prev, activeCharacterId: char.id }))
                      setRightTab('chat')
                    }}
                    className={`w-full text-left rounded-xl p-3 border transition-all cursor-pointer ${
                      active
                        ? 'bg-cream border-cobalt shadow-sm'
                        : 'bg-cream/65 border-espresso/8 hover:border-espresso/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-8 w-8 rounded-full inline-flex items-center justify-center text-[11px] font-bold shrink-0"
                          style={{
                            backgroundColor: char.accent,
                            color: char.accent === '#B98C22' ? '#1F1B18' : '#F5EEDC',
                          }}
                        >
                          {char.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-espresso truncate">
                            {char.name}
                          </p>
                          <p className="text-[10.5px] text-slate-warm truncate">
                            {char.role}
                          </p>
                        </div>
                      </div>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0"
                        style={{ backgroundColor: mood.bg, color: mood.text }}
                      >
                        {mood.label}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[10.5px] text-slate-warm">
                      <span>Trust</span>
                      <span className="font-bold text-espresso">{cs?.trust ?? char.initialTrust}/100</span>
                    </div>
                    <div className="mt-1 h-1 rounded-full bg-espresso/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${cs?.trust ?? char.initialTrust}%`,
                          backgroundColor: char.accent,
                        }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        </aside>

        {/* CENTER COLUMN — Workplace Environment & Decision Console */}
        <section className="lg:col-span-5 space-y-4">
          {/* Compact Central Workplace Scene Banner */}
          <div className="relative rounded-2xl overflow-hidden border border-espresso/12 bg-espresso">
            <img
              src={businessImg}
              alt="Startup war room workplace"
              className="h-36 sm:h-40 w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/35 to-espresso/20" />
            <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-butter">
                  {currentStage.label} · {currentStage.timeContext}
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-cream leading-tight">
                  {currentStage.title}
                </h1>
              </div>
              <div className="flex -space-x-2 shrink-0">
                {scenario.characters.map((char) => (
                  <span
                    key={char.id}
                    title={`${char.name} (${char.role})`}
                    className="h-8 w-8 rounded-full border-2 border-cream inline-flex items-center justify-center text-[10px] font-bold"
                    style={{
                      backgroundColor: char.accent,
                      color: char.accent === '#B98C22' ? '#1F1B18' : '#F5EEDC',
                    }}
                  >
                    {char.initials}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Incoming Alert Card */}
          {currentStage.incomingAlert && (
            <div
              className={`rounded-2xl p-4 border ${
                currentStage.incomingAlert.severity === 'urgent'
                  ? 'bg-[#F9E7E5] border-cherry/35'
                  : currentStage.incomingAlert.severity === 'warning'
                  ? 'bg-butter-soft/65 border-butter'
                  : 'bg-[#E6ECF8] border-cobalt/25'
              }`}
            >
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] mb-1.5">
                <AlertTriangle
                  className={`h-3.5 w-3.5 ${
                    currentStage.incomingAlert.severity === 'urgent'
                      ? 'text-cherry'
                      : currentStage.incomingAlert.severity === 'warning'
                      ? 'text-[#8C680D]'
                      : 'text-cobalt'
                  }`}
                />
                <span>
                  {currentStage.incomingAlert.sender} · {currentStage.incomingAlert.channel}
                </span>
              </div>
              <p className="text-sm font-medium leading-relaxed text-espresso">
                {currentStage.incomingAlert.message}
              </p>
            </div>
          )}

          {/* Stage Brief + Consequence / Decision Console */}
          <div className="rounded-2xl bg-cream-warm/70 border border-espresso/10 p-5 space-y-4">
            <p className="text-sm leading-relaxed text-espresso/88">
              {currentStage.brief}
            </p>

            {dynamicNotes.map((note) => (
              <div
                key={note.flag}
                className="rounded-xl bg-cream border border-espresso/10 px-3.5 py-2.5 text-xs leading-relaxed text-espresso/85"
              >
                <span className="font-bold text-cobalt">Context from prior call:</span>{' '}
                {note.note}
              </div>
            ))}

            {diffConfig.showHints && currentStage.hint && !state.pendingConsequence && (
              <div className="flex items-start gap-2 rounded-xl bg-butter-soft/55 border border-butter/80 px-3.5 py-2.5 text-xs text-espresso/85">
                <Lightbulb className="h-4 w-4 text-[#8C680D] shrink-0 mt-0.5" />
                <span>{currentStage.hint}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {state.pendingConsequence ? (
                <motion.div
                  key="consequence"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-2xl bg-cream border border-sage/55 p-5 space-y-3"
                >
                  <div className="flex items-center gap-2 text-sage-deep">
                    <CheckCircle2 className="h-5 w-5" />
                    <h2 className="font-display text-lg font-bold text-espresso">
                      {state.pendingConsequence.consequenceTitle}
                    </h2>
                  </div>

                  {state.pendingConsequence.isFreeText && state.pendingConsequence.playerText && (
                    <p className="text-xs italic text-slate-warm bg-cream-warm/80 rounded-lg px-3 py-2">
                      Your custom response (&ldquo;{state.pendingConsequence.playerText}&rdquo;) was interpreted as:{' '}
                      <span className="font-semibold text-espresso">
                        {state.pendingConsequence.choiceLabel}
                      </span>
                    </p>
                  )}

                  <p className="text-sm leading-relaxed text-espresso/85">
                    {state.pendingConsequence.consequenceSummary}
                  </p>

                  {state.pendingConsequence.deltas.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {state.pendingConsequence.deltas.map((d) => (
                        <span
                          key={d}
                          className="rounded-full bg-cream-warm border border-espresso/12 px-2.5 py-1 text-[11px] font-semibold text-espresso"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setState((prev) => advanceAfterConsequence(scenario, prev))}
                    className="mt-2 inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-semibold text-cream hover:bg-cobalt-deep transition-colors cursor-pointer"
                  >
                    {currentStage.defaultNextStageId ? 'Continue to Next Stage' : 'View Growth Report'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="choices"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-3"
                >
                  <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-slate-warm">
                    Choose Your Action
                  </h2>
                  {currentStage.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() =>
                        setState((prev) => applyDecisionChoice(scenario, prev, choice))
                      }
                      className="w-full text-left rounded-2xl bg-cream border border-espresso/12 p-4 hover:border-cobalt hover:bg-butter-soft/30 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-cobalt">
                          {choice.tag}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-warm group-hover:text-cobalt">
                          Select →
                        </span>
                      </div>
                      <p className="font-display text-[15px] font-bold text-espresso">
                        {choice.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-espresso/75">
                        {choice.summary}
                      </p>
                      <p className="mt-2 text-[11px] text-slate-warm italic">
                        Trade-off: {choice.tradeOffHint}
                      </p>
                    </button>
                  ))}

                  {/* Free-text decision input */}
                  <form
                    onSubmit={handleFreeTextSubmit}
                    className="pt-3 border-t border-espresso/10 space-y-2"
                  >
                    <label
                      htmlFor="free-text-action"
                      className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-warm"
                    >
                      Or write your own decision
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="free-text-action"
                        type="text"
                        value={freeTextDecision}
                        onChange={(e) => setFreeTextDecision(e.target.value)}
                        placeholder="e.g., Ship analytics live, defer onboarding with a mockup..."
                        className="flex-1 rounded-xl bg-cream border border-espresso/14 px-3.5 py-2.5 text-sm text-espresso placeholder:text-slate-warm/65 focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15"
                      />
                      <button
                        type="submit"
                        disabled={!freeTextDecision.trim() || isClassifying}
                        className="rounded-xl bg-espresso px-4 py-2.5 text-xs font-semibold text-cream disabled:opacity-40 hover:bg-cobalt transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        {isClassifying ? 'Interpreting...' : 'Commit'}
                      </button>
                    </div>
                    {clarification && (
                      <div className="rounded-xl bg-butter-soft/75 border border-butter px-3.5 py-2.5 text-xs text-espresso space-y-1">
                        <p className="font-semibold">Please clarify your decision:</p>
                        <p className="text-espresso/85">{clarification.question}</p>
                      </div>
                    )}
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* RIGHT COLUMN — Tabbed Team Conversation & Event Feed */}
        <aside className="lg:col-span-4 rounded-2xl bg-cream-warm/75 border border-espresso/10 flex flex-col lg:sticky lg:top-20 overflow-hidden max-h-[calc(100vh-6.25rem)]">
          {/* Tabs */}
          <div className="flex border-b border-espresso/10 bg-cream/60">
            <button
              type="button"
              onClick={() => setRightTab('chat')}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5 cursor-pointer border-b-2 transition-colors ${
                rightTab === 'chat'
                  ? 'border-cobalt text-cobalt bg-cream'
                  : 'border-transparent text-slate-warm hover:text-espresso'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Team Chat
            </button>
            <button
              type="button"
              onClick={() => setRightTab('events')}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5 cursor-pointer border-b-2 transition-colors ${
                rightTab === 'events'
                  ? 'border-cobalt text-cobalt bg-cream'
                  : 'border-transparent text-slate-warm hover:text-espresso'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Event Feed ({state.eventLog.length})
            </button>
          </div>

          {rightTab === 'chat' ? (
            <div className="flex flex-col flex-1 min-h-[24rem]">
              {/* Active character header */}
              <div className="px-4 py-3 border-b border-espresso/8 bg-cream/40 flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold text-espresso">
                    {activeChar.name}
                  </p>
                  <p className="text-[11px] text-slate-warm">
                    {activeChar.role} · {activeChar.archetype}
                  </p>
                </div>
                <span className="rounded-full border border-espresso/10 bg-cream px-2 py-0.5 text-[10px] font-semibold text-slate-warm">
                  Scripted
                </span>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeCharMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'player' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.sender === 'player'
                          ? 'bg-cobalt text-cream rounded-br-sm'
                          : 'bg-cream border border-espresso/10 text-espresso rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 text-[10px] text-slate-warm">
                      {msg.senderName} · {msg.timestamp}
                    </span>
                  </div>
                ))}
                {isReplying && (
                  <p className="text-[11px] italic text-slate-warm">
                    {activeChar.name.split(' ')[0]} is thinking...
                  </p>
                )}
              </div>

              {/* Quick prompts */}
              <div className="px-3 pt-2 pb-1 flex flex-wrap gap-1.5 border-t border-espresso/8 bg-cream/35">
                {activeChar.quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendChat(q)}
                    className="text-left rounded-full bg-cream border border-espresso/12 px-2.5 py-1 text-[10.5px] font-medium text-espresso/85 hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSendChat()
                }}
                className="p-3 bg-cream/60 border-t border-espresso/8 flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Ask ${activeChar.name.split(' ')[0]}...`}
                  className="flex-1 rounded-xl bg-cream border border-espresso/14 px-3 py-2 text-xs text-espresso focus:outline-none focus:border-cobalt"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isReplying}
                  aria-label="Send message"
                  className="rounded-xl bg-cobalt px-3 py-2 text-cream disabled:opacity-40 hover:bg-cobalt-deep transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 min-h-[24rem]">
              {state.eventLog.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-xl bg-cream border border-espresso/10 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.12em]">
                    <span
                      className={
                        evt.kind === 'alert'
                          ? 'text-cherry'
                          : evt.kind === 'decision'
                          ? 'text-cobalt'
                          : 'text-sage-deep'
                      }
                    >
                      {evt.stageLabel}
                    </span>
                    <span className="text-slate-warm">{evt.timestamp}</span>
                  </div>
                  <p className="text-xs font-bold text-espresso">{evt.title}</p>
                  <p className="text-[11.5px] leading-relaxed text-espresso/78">
                    {evt.detail}
                  </p>
                  {evt.deltas && evt.deltas.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {evt.deltas.map((d) => (
                        <span
                          key={d}
                          className="rounded-full bg-cream-warm px-2 py-0.5 text-[10px] font-semibold text-espresso"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </main>

      {/* Exit Confirmation Modal */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-espresso/50 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="rounded-2xl bg-cream border border-espresso/15 p-6 max-w-sm w-full space-y-4 shadow-2xl"
            >
              <h2 className="font-display text-xl font-bold text-espresso">
                Exit this simulation?
              </h2>
              <p className="text-sm text-espresso/78 leading-relaxed">
                Your progress in this current run will be reset when you return to the landing page.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="rounded-full border border-espresso/15 px-4 py-2 text-xs font-semibold text-espresso hover:bg-cream-warm cursor-pointer"
                >
                  Stay in Mission
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="rounded-full bg-cherry px-4 py-2 text-xs font-semibold text-cream hover:bg-cherry-deep cursor-pointer"
                >
                  Exit to Home
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MetricPill({
  icon,
  label,
  value,
  warn,
}: {
  icon: React.ReactNode
  label: string
  value: string
  warn?: boolean
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 border text-xs ${
        warn
          ? 'bg-[#F9E7E5] border-cherry/40 text-cherry'
          : 'bg-cream-warm/80 border-espresso/10 text-espresso'
      }`}
    >
      {icon}
      <span className="text-[10.5px] font-medium text-slate-warm">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  )
}
