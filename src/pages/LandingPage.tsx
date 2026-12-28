import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
} from 'lucide-react'
import { SceneCanvas } from '../components/three/SceneCanvas'
import { CharacterProfileDrawer } from '../components/CharacterProfileDrawer'
import { MagneticButton } from '../components/MagneticButton'
import {
  CRISIS_OBJECTIVES,
  DECISION_OPTIONS,
  FOUR_WORLDS,
  TEAM_CHARACTERS,
  type CharacterId,
  type WorldExperience,
} from '../data/experience'

import businessImg from '../assets/cat-business.jpg'
import healthcareImg from '../assets/cat-healthcare.jpg'
import eventsImg from '../assets/cat-events.jpg'
import communicationImg from '../assets/cat-communication.jpg'

const WORLD_IMAGES: Record<WorldExperience['previewImageKey'], string> = {
  business: businessImg,
  healthcare: healthcareImg,
  events: eventsImg,
  communication: communicationImg,
}

const SCENE_NAV = [
  { id: 'hero', label: 'Intro' },
  { id: 'team', label: 'Team' },
  { id: 'crisis', label: 'Crisis' },
  { id: 'decision', label: 'Decision' },
  { id: 'worlds', label: 'Worlds' },
  { id: 'enter', label: 'Start' },
]

export function LandingPage() {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [selectedCharacterId, setSelectedCharacterId] = useState<CharacterId | null>(null)
  const [hoveredCharacterId, setHoveredCharacterId] = useState<CharacterId | null>(null)
  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null)
  const [reasoning, setReasoning] = useState('')
  const [activeWorldId, setActiveWorldId] = useState<string>(FOUR_WORLDS[0].id)

  useEffect(() => {
    let raf = 0
    const updateScroll = () => {
      raf = 0
      const max = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      )
      setScrollProgress(Math.min(Math.max(window.scrollY / max, 0), 1))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll)
    }
    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const selectedCharacter =
    TEAM_CHARACTERS.find((c) => c.id === selectedCharacterId) ?? null
  const hoveredCharacter =
    TEAM_CHARACTERS.find((c) => c.id === hoveredCharacterId) ?? null
  const selectedDecision =
    DECISION_OPTIONS.find((d) => d.id === selectedDecisionId) ?? null
  const activeWorld =
    FOUR_WORLDS.find((w) => w.id === activeWorldId) ?? FOUR_WORLDS[0]

  const currentSceneIndex = Math.min(
    Math.floor(scrollProgress * SCENE_NAV.length),
    SCENE_NAV.length - 1
  )

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="relative min-h-screen text-espresso">
      {/* Persistent real-time 3D collaborative office */}
      <SceneCanvas
        scrollProgress={scrollProgress}
        selectedCharacter={selectedCharacterId}
        onSelectCharacter={(id) =>
          setSelectedCharacterId((prev) => (prev === id ? null : id))
        }
        onHoverCharacter={setHoveredCharacterId}
        activeWorld={activeWorld}
        decisionMood={selectedDecision?.mood ?? null}
      />

      {/* Top minimal floating navigation */}
      <header className="fixed top-0 inset-x-0 z-30 pointer-events-none">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-4 sm:pt-5 flex items-center justify-between gap-4">
          <a
            href="#hero"
            className="pointer-events-auto scene-panel inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-espresso transition-transform hover:scale-[1.02]"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-cobalt" />
            <span className="font-display text-sm font-extrabold tracking-[0.12em] uppercase">
              Experia
            </span>
          </a>

          <nav
            aria-label="Scene navigation"
            className="hidden md:flex pointer-events-auto scene-panel rounded-full px-2 py-1.5 items-center gap-1"
          >
            {[
              { id: 'team', label: 'The Team' },
              { id: 'crisis', label: 'The Crisis' },
              { id: 'decision', label: 'Try It' },
              { id: 'worlds', label: 'Worlds' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-espresso/80 hover:text-cobalt hover:bg-cobalt/8 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pointer-events-auto">
            <MagneticButton
              onClick={() => scrollToSection('worlds')}
              className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 sm:px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-cream shadow-lg shadow-cobalt/25 transition-colors hover:bg-cobalt-deep cursor-pointer"
            >
              Explore Experiences
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>
          </div>
        </div>
      </header>

      {/* Subtle right-side scroll progress rail */}
      <aside
        aria-label="Story progress"
        className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5 pointer-events-none"
      >
        {SCENE_NAV.map((item, idx) => {
          const active = idx === currentSceneIndex
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="pointer-events-auto group flex items-center gap-2 cursor-pointer"
              aria-label={`Jump to ${item.label}`}
            >
              <span
                className={`text-[10px] font-semibold uppercase tracking-[0.14em] transition-opacity ${
                  active
                    ? 'opacity-100 text-cobalt'
                    : 'opacity-0 group-hover:opacity-75 text-espresso'
                }`}
              >
                {item.label}
              </span>
              <span
                className={`rounded-full transition-all duration-300 ${
                  active
                    ? 'h-5 w-2 bg-cobalt'
                    : 'h-2 w-2 bg-espresso/25 group-hover:bg-sage-deep'
                }`}
              />
            </button>
          )
        })}
      </aside>

      {/* Interactive Character Profile Drawer */}
      <CharacterProfileDrawer
        character={selectedCharacter}
        onClose={() => setSelectedCharacterId(null)}
      />

      {/* Scroll-linked story layer floating cleanly above the 3D scene */}
      <main className="relative z-10 pointer-events-none">
        {/* ═══ SCENE 1 — HERO: ENTER THE WORLD ═══ */}
        <section
          id="hero"
          className="relative min-h-[100svh] flex flex-col justify-between px-5 sm:px-8 pt-28 pb-10 mx-auto max-w-7xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-cream/90 border border-espresso/12 px-3.5 py-1.5 backdrop-blur-sm mb-5">
              <Sparkles className="h-3.5 w-3.5 text-cobalt" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-espresso/85">
                Interactive 3D Workplace
              </span>
            </div>

            <p className="font-display text-sm sm:text-base font-extrabold tracking-[0.26em] uppercase text-cobalt mb-2">
              EXPERIA
            </p>

            <h1 className="font-display text-[clamp(2.65rem,6vw,5rem)] font-extrabold leading-[1.02] text-espresso drop-shadow-[0_2px_20px_rgba(245,238,220,0.9)]">
              Experience the world before you enter it.
            </h1>

            <p className="mt-4 text-base sm:text-lg font-medium text-espresso/82 tracking-[0.02em] drop-shadow-[0_1px_12px_rgba(245,238,220,0.95)]">
              Experience. Experiment. Evolve.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4 pointer-events-auto">
              <MagneticButton
                onClick={() => scrollToSection('worlds')}
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 sm:px-7 py-3.5 text-sm font-semibold text-cream shadow-xl shadow-cobalt/25 transition-colors hover:bg-cobalt-deep cursor-pointer"
              >
                Explore Experiences
                <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollToSection('team')}
                className="scene-panel inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-espresso hover:bg-butter-soft transition-colors cursor-pointer"
              >
                Meet the team
                <ArrowDown className="h-4 w-4 text-cobalt" />
              </button>
            </div>
          </motion.div>

          {/* Minimal bottom interaction cue */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
            <div className="scene-panel rounded-full px-4 py-2 text-xs text-espresso/85 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-sage-deep animate-pulse" />
              <span>Move mouse to look around · Scroll to step inside</span>
            </div>
            {hoveredCharacter && !selectedCharacter && (
              <div className="scene-panel rounded-full px-4 py-2 text-xs font-semibold text-espresso">
                Click{' '}
                <span style={{ color: hoveredCharacter.accent }}>
                  {hoveredCharacter.name}
                </span>{' '}
                to open profile
              </div>
            )}
          </div>
        </section>

        {/* ═══ SCENE 2 — MEET THE PEOPLE ═══ */}
        <section
          id="team"
          className="relative min-h-[95svh] flex flex-col justify-between px-5 sm:px-8 py-24 mx-auto max-w-7xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="scene-panel rounded-3xl p-6 sm:p-7 max-w-md pointer-events-auto"
          >
            <div className="flex items-center gap-2 text-cobalt mb-2">
              <Users className="h-4 w-4" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">
                Scene 02 · Meet the People
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] text-espresso">
              Four perspectives. One shared launch.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-espresso/80">
              Hover or click any teammate directly in the 3D studio — or choose a name below — to see their role, personality, and what they are working on right now.
            </p>

            {/* Touch-friendly character selector pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {TEAM_CHARACTERS.map((char) => {
                const active = selectedCharacterId === char.id
                const useDarkText = char.accent === '#D6A832'
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() =>
                      setSelectedCharacterId((prev) => (prev === char.id ? null : char.id))
                    }
                    className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? char.accent : '#F5EEDC',
                      color: active && !useDarkText ? '#F5EEDC' : '#1F1B18',
                      border: `1px solid ${active ? char.accent : 'rgba(31,27,24,0.14)'}`,
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor:
                          active && !useDarkText ? '#F5EEDC' : char.accent,
                      }}
                    />
                    {char.name.split(' ')[0]}
                  </button>
                )
              })}
            </div>
          </motion.div>

          <div className="h-12" />
        </section>

        {/* ═══ SCENE 3 — THE CRISIS ═══ */}
        <section
          id="crisis"
          className="relative min-h-[95svh] flex items-center px-5 sm:px-8 py-24 mx-auto max-w-7xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-center">
            {/* Dramatic floating client alert */}
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 scene-panel-dark rounded-3xl p-6 sm:p-8 text-cream pointer-events-auto"
            >
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-cherry/25 border border-cherry/55 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5B0AB]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Client Update
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-butter">
                  <Clock className="h-3.5 w-3.5" />
                  2h 00m left
                </span>
              </div>

              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/55 mb-2">
                Scene 03 · The Crisis
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-[1.15] text-cream">
                &ldquo;The client has changed the requirements. We have two hours left.&rdquo;
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-cream/78">
                The lighting shifts, the team pauses mid-conversation, and the stakes become real. Every call you make next shapes trust, calm, and launch stability.
              </p>
            </motion.div>

            {/* Progressive mission objectives */}
            <div className="lg:col-span-4 lg:col-start-9 flex flex-col gap-3 pointer-events-auto">
              {CRISIS_OBJECTIVES.map((obj, idx) => (
                <motion.div
                  key={obj}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.5,
                    delay: 0.12 + idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="scene-panel rounded-2xl px-4 py-3.5 flex items-start gap-3"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cherry/15 text-[11px] font-bold text-cherry">
                    {idx + 1}
                  </span>
                  <p className="text-[13px] font-medium leading-snug text-espresso/90">
                    {obj}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ SCENE 4 — MAKE YOUR FIRST DECISION ═══ */}
        <section
          id="decision"
          className="relative min-h-[100svh] flex items-center px-5 sm:px-8 py-24 mx-auto max-w-7xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="scene-panel pointer-events-auto w-full max-w-3xl mx-auto rounded-3xl p-6 sm:p-9"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt">
                Scene 04 · Interactive Preview
              </span>
              <span className="text-xs font-medium text-slate-warm">
                Scripted frontend demo
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-[1.1] text-espresso">
              The client changed requirements right before launch. What should your team do?
            </h2>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DECISION_OPTIONS.map((option) => {
                const active = selectedDecisionId === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedDecisionId(option.id)}
                    className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
                      active
                        ? 'bg-cobalt text-cream border-cobalt shadow-lg shadow-cobalt/20'
                        : 'bg-cream/95 text-espresso border-espresso/12 hover:border-cobalt hover:bg-butter-soft/45'
                    }`}
                  >
                    <div>
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-[0.14em] mb-2 ${
                          active ? 'text-butter' : 'text-cherry'
                        }`}
                      >
                        {option.tag}
                      </span>
                      <h3 className="font-display text-[15px] font-bold leading-snug">
                        {option.label}
                      </h3>
                      <p
                        className={`mt-2 text-xs leading-relaxed ${
                          active ? 'text-cream/85' : 'text-espresso/72'
                        }`}
                      >
                        {option.summary}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Optional reasoning input */}
            <div className="mt-5">
              <label
                htmlFor="decision-reasoning"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-warm mb-1.5"
              >
                Optional: Why would you choose this?
              </label>
              <textarea
                id="decision-reasoning"
                rows={2}
                value={reasoning}
                onChange={(e) => setReasoning(e.target.value)}
                placeholder="Jot down your rationale before checking the team reaction..."
                className="w-full rounded-xl bg-cream border border-espresso/14 px-3.5 py-2.5 text-sm text-espresso placeholder:text-slate-warm/70 focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15 resize-none"
              />
            </div>

            {/* Scripted consequence & character reaction */}
            <AnimatePresence mode="wait">
              {selectedDecision ? (
                <motion.div
                  key={selectedDecision.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="mt-6 rounded-2xl bg-cream-warm/95 border border-sage/50 p-5"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-2 text-sage-deep">
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      <h4 className="font-display text-lg font-bold text-espresso">
                        {selectedDecision.outcomeTitle}
                      </h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedDecision.metrics.map((m) => (
                        <span
                          key={m.label}
                          className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-espresso border border-espresso/10"
                        >
                          {m.label}: <span className="text-cobalt">{m.value}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-espresso/85">
                    {selectedDecision.outcomeText}
                  </p>

                  {reasoning.trim() && (
                    <p className="mt-2.5 text-xs italic text-slate-warm">
                      Your note logged: &ldquo;{reasoning.trim()}&rdquo;
                    </p>
                  )}

                  <div className="mt-4 pt-3.5 border-t border-espresso/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedDecision.teamReaction.map((r) => (
                      <div key={r.name} className="text-[12.5px] leading-relaxed text-espresso/85">
                        <span className="font-bold text-espresso">{r.name}:</span>{' '}
                        &ldquo;{r.quote}&rdquo;
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <p className="mt-4 text-xs text-slate-warm">
                  Select an option above to see the immediate team reaction and shift the 3D studio atmosphere.
                </p>
              )}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* ═══ SCENE 5 — EXPLORE FOUR WORLDS ═══ */}
        <section
          id="worlds"
          className="relative min-h-[100svh] flex items-center px-5 sm:px-8 py-24 mx-auto max-w-7xl"
        >
          <div className="w-full pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              className="max-w-xl mb-8"
            >
              <span className="inline-block rounded-full bg-cream/92 border border-espresso/12 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt mb-3">
                Scene 05 · Explore Four Worlds
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.06] text-espresso drop-shadow-[0_2px_18px_rgba(245,238,220,0.92)]">
                Choose the world you want to step into.
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* 4 selectable world cards */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FOUR_WORLDS.map((world) => {
                  const active = activeWorld.id === world.id
                  return (
                    <button
                      key={world.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveWorldId(world.id)}
                      className={`text-left rounded-2xl p-4 transition-all cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                        active
                          ? 'bg-cream border-2 shadow-xl -translate-y-0.5'
                          : 'scene-panel border hover:bg-cream hover:-translate-y-0.5'
                      }`}
                      style={{
                        borderColor: active ? world.accent : 'rgba(31,27,24,0.1)',
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className="text-[11px] font-extrabold tracking-[0.14em]"
                            style={{ color: world.accent }}
                          >
                            {world.index}
                          </span>
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: world.accent }}
                          />
                        </div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-warm mb-1">
                          {world.category}
                        </p>
                        <h3 className="font-display text-xl font-extrabold text-espresso leading-tight">
                          {world.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-espresso/75">
                          {world.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-espresso/8 flex items-center justify-between text-[11px] font-semibold text-espresso/75">
                        <span>{world.duration}</span>
                        <span style={{ color: world.accent }}>
                          {active ? 'Selected' : 'Preview →'}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Active world environmental preview */}
              <motion.div
                key={activeWorld.id}
                initial={{ opacity: 0.4, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.38 }}
                className="lg:col-span-5 scene-panel rounded-3xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={WORLD_IMAGES[activeWorld.previewImageKey]}
                    alt={`${activeWorld.title} environmental preview`}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-transparent" />
                  <span
                    className="absolute top-3.5 left-3.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                    style={{
                      backgroundColor: activeWorld.accent,
                      color: activeWorld.id === 'the-event-crisis' ? '#1F1B18' : '#F5EEDC',
                    }}
                  >
                    {activeWorld.category}
                  </span>
                  <div className="absolute bottom-3.5 inset-x-4 text-cream">
                    <h3 className="font-display text-2xl font-extrabold leading-tight">
                      {activeWorld.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-sm leading-relaxed text-espresso/85">
                      <span className="font-semibold text-espresso">Core challenge:</span>{' '}
                      {activeWorld.keyChallenge}
                    </p>
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {activeWorld.focusSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full px-3 py-1 text-[11px] font-semibold"
                          style={{
                            backgroundColor: activeWorld.bgTint,
                            color: '#1F1B18',
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {activeWorld.id === 'startup-under-pressure' ? (
                    <div className="border-t border-espresso/10 pt-3 flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-sage-deep">
                        Playable now
                      </span>
                      <Link
                        to="/simulate/startup-under-pressure"
                        className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 py-2 text-xs font-semibold text-cream hover:bg-cobalt-deep transition-colors"
                      >
                        Enter Simulation
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-warm border-t border-espresso/10 pt-3">
                      Environment preview active — live 3D backdrop tinted to match this world. Full interactive scenario arrives in an upcoming phase.
                    </p>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ═══ SCENE 6 — ENTER EXPERIA ═══ */}
        <section
          id="enter"
          className="relative min-h-[75svh] flex flex-col justify-end px-5 sm:px-8 pt-20 pb-8 mx-auto max-w-7xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="scene-panel-dark pointer-events-auto rounded-3xl p-8 sm:p-12 text-center text-cream max-w-3xl mx-auto w-full mb-12"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-butter mb-3">
              Experience. Experiment. Evolve.
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.06]">
              Your experience starts here.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-cream/78 max-w-xl mx-auto leading-relaxed">
              Step beyond passive lectures into living scenarios where judgment, empathy, and composure are learned firsthand.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <MagneticButton
                onClick={() => scrollToSection('worlds')}
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-7 py-3.5 text-sm font-semibold text-cream shadow-lg shadow-cobalt/35 hover:bg-butter hover:text-espresso transition-colors cursor-pointer"
              >
                Explore Experiences
                <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>
              <button
                type="button"
                onClick={() => scrollToSection('team')}
                className="rounded-full border border-cream/25 px-6 py-3.5 text-sm font-semibold text-cream/90 hover:bg-cream/10 transition-colors cursor-pointer"
              >
                Revisit the Team
              </button>
            </div>
          </motion.div>

          {/* Compact minimal footer */}
          <footer className="pointer-events-auto scene-panel rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-warm">
            <div className="flex items-center gap-2.5 text-espresso font-display font-extrabold tracking-[0.12em] uppercase">
              <span className="h-2 w-2 rounded-full bg-cobalt" />
              Experia
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSection('team')}
                className="hover:text-cobalt transition-colors cursor-pointer"
              >
                Team
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('crisis')}
                className="hover:text-cobalt transition-colors cursor-pointer"
              >
                Crisis
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('worlds')}
                className="hover:text-cobalt transition-colors cursor-pointer"
              >
                Worlds
              </button>
            </div>
            <span>&copy; {new Date().getFullYear()} Experia</span>
          </footer>
        </section>
      </main>
    </div>
  )
}
