import { ArrowLeft, ArrowRight, Clock, Coins, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { DifficultyLevel, ScenarioConfig } from '../../simulation/types'

interface SimulationBriefingProps {
  scenario: ScenarioConfig
  difficulty: DifficultyLevel
  onSelectDifficulty: (d: DifficultyLevel) => void
  onStart: () => void
  engineModeLabel: string
}

const DIFF_ORDER: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced']

export function SimulationBriefing({
  scenario,
  difficulty,
  onSelectDifficulty,
  onStart,
  engineModeLabel,
}: SimulationBriefingProps) {
  const activeDiff = scenario.difficulties[difficulty]

  return (
    <div className="min-h-screen bg-cream text-espresso">
      {/* Top minimal bar */}
      <header className="border-b border-espresso/10 bg-cream/95 sticky top-0 z-20 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-espresso/75 hover:text-cobalt transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Experia
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full bg-butter-soft border border-espresso/10 px-3 py-1 text-[11px] font-semibold text-espresso">
            <Sparkles className="h-3.5 w-3.5 text-cobalt" />
            Simulation Studio
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Scenario brief */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cobalt mb-2">
                {scenario.category} · Role: {scenario.role}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.05] text-espresso">
                {scenario.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-espresso/80 max-w-2xl">
                {scenario.situation}
              </p>
            </div>

            {/* Incoming alert preview */}
            <div className="rounded-2xl bg-espresso text-cream p-5 border border-espresso">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-butter mb-2">
                Opening Alert
              </p>
              <p className="text-sm leading-relaxed text-cream/90">
                {scenario.initialAlert}
              </p>
            </div>

            {/* Team lineup */}
            <div>
              <h2 className="font-display text-xl font-bold text-espresso mb-3">
                Your Team
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {scenario.characters.map((char) => (
                  <div
                    key={char.id}
                    className="rounded-2xl bg-cream-warm/65 border border-espresso/10 p-4"
                  >
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold shrink-0"
                        style={{
                          backgroundColor: char.accent,
                          color: char.accent === '#B98C22' ? '#1F1B18' : '#F5EEDC',
                        }}
                      >
                        {char.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-espresso truncate">
                          {char.name}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-warm">
                          {char.role}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-espresso/78">
                      {char.personality}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Difficulty & Start panel */}
          <aside className="lg:col-span-5 rounded-3xl bg-cream-warm/80 border border-espresso/12 p-6 sm:p-7 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-espresso">
                Select Difficulty
              </h2>
              <p className="mt-1 text-xs text-slate-warm">
                Adjusts available time, reserve budget, coaching hints, and trade-off severity.
              </p>
            </div>

            <div className="space-y-2.5">
              {DIFF_ORDER.map((level) => {
                const cfg = scenario.difficulties[level]
                const active = difficulty === level
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onSelectDifficulty(level)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                      active
                        ? 'bg-cobalt text-cream border-cobalt shadow-md shadow-cobalt/20'
                        : 'bg-cream text-espresso border-espresso/12 hover:border-cobalt'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-bold">
                        {cfg.label}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          active ? 'text-butter' : 'text-slate-warm'
                        }`}
                      >
                        {cfg.timeMinutes}m · ${cfg.startingBudget.toLocaleString()}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        active ? 'text-cream/85' : 'text-espresso/72'
                      }`}
                    >
                      {cfg.description}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Selected modifier summary */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-cream border border-espresso/10 py-2.5 px-2">
                <Clock className="h-3.5 w-3.5 mx-auto text-cobalt mb-1" />
                <p className="text-xs font-bold">{activeDiff.timeMinutes}m</p>
                <p className="text-[10px] text-slate-warm">Clock</p>
              </div>
              <div className="rounded-xl bg-cream border border-espresso/10 py-2.5 px-2">
                <Coins className="h-3.5 w-3.5 mx-auto text-cobalt mb-1" />
                <p className="text-xs font-bold">${activeDiff.startingBudget.toLocaleString()}</p>
                <p className="text-[10px] text-slate-warm">Reserve</p>
              </div>
              <div className="rounded-xl bg-cream border border-espresso/10 py-2.5 px-2">
                <ShieldCheck className="h-3.5 w-3.5 mx-auto text-sage-deep mb-1" />
                <p className="text-xs font-bold">{activeDiff.showHints ? 'On' : 'Off'}</p>
                <p className="text-[10px] text-slate-warm">Hints</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onStart}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-cobalt px-6 py-3.5 text-sm font-semibold text-cream shadow-lg shadow-cobalt/25 hover:bg-cobalt-deep transition-colors cursor-pointer"
            >
              Start Simulation
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="text-[11px] leading-relaxed text-slate-warm border-t border-espresso/10 pt-3">
              Engine mode: <span className="font-semibold text-espresso">{engineModeLabel}</span>. Teammate interactions are scripted and contextual.
            </p>
          </aside>
        </div>
      </main>
    </div>
  )
}
