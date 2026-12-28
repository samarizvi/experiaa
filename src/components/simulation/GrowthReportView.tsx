import { ArrowLeft, Award, RotateCcw, Sparkles, TrendingUp, AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { GrowthReport } from '../../simulation/types'

interface GrowthReportViewProps {
  report: GrowthReport
  scenarioTitle: string
  onReplay: () => void
}

export function GrowthReportView({
  report,
  scenarioTitle,
  onReplay,
}: GrowthReportViewProps) {
  const outcomeAccent =
    report.outcomeTier === 'strong'
      ? 'bg-sage-deep text-cream'
      : report.outcomeTier === 'balanced'
      ? 'bg-cobalt text-cream'
      : report.outcomeTier === 'strained'
      ? 'bg-butter text-espresso'
      : 'bg-cherry text-cream'

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <header className="border-b border-espresso/10 bg-cream/95 sticky top-0 z-20 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-espresso/75 hover:text-cobalt transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Experia
          </Link>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt px-4 py-2 text-xs font-semibold text-cream hover:bg-cobalt-deep transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Scenario
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8 py-10 space-y-8">
        {/* Outcome banner */}
        <section className="rounded-3xl bg-espresso text-cream p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] ${outcomeAccent}`}
            >
              <Award className="h-3.5 w-3.5" />
              Growth Report · {report.difficulty}
            </span>
            <span className="text-xs text-cream/65">{scenarioTitle}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
            {report.outcomeTitle}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-cream/80 max-w-3xl">
            {report.outcomeSummary}
          </p>

          <div className="mt-7 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Client Trust', value: `${report.finalMetrics.clientTrust}/100` },
              { label: 'Team Morale', value: `${report.finalMetrics.teamMorale}/100` },
              { label: 'Build Quality', value: `${report.finalMetrics.quality}/100` },
              { label: 'Time Left', value: `${report.finalMetrics.timeRemaining}m` },
              { label: 'Budget Left', value: `$${report.finalMetrics.budget.toLocaleString()}` },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-2xl bg-cream/8 border border-cream/12 px-3.5 py-3"
              >
                <p className="text-[10px] uppercase tracking-[0.14em] text-cream/60">
                  {m.label}
                </p>
                <p className="mt-1 font-display text-lg font-bold text-butter">
                  {m.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Rubric Skill Assessments */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-espresso">
                Rubric Assessment
              </h2>
              <p className="text-xs text-slate-warm">
                Calculated deterministically from your observed decisions, dialogue, and ending metrics.
              </p>
            </div>
            <span className="text-[11px] font-medium text-slate-warm">
              {report.engineModeLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {report.skills.map((skill) => {
              const barColor =
                skill.tier === 'Strong'
                  ? '#557872'
                  : skill.tier === 'Developing'
                  ? '#2449A5'
                  : '#C84B43'
              return (
                <div
                  key={skill.key}
                  className="rounded-2xl bg-cream-warm/70 border border-espresso/10 p-5"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-lg font-bold text-espresso">
                      {skill.label}
                    </h3>
                    <span className="text-sm font-extrabold" style={{ color: barColor }}>
                      {skill.score}/100
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-espresso/10 overflow-hidden mb-3">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${skill.score}%`, backgroundColor: barColor }}
                    />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-warm mb-2">
                    {skill.tier}
                  </p>
                  <ul className="space-y-1.5">
                    {skill.evidence.map((e) => (
                      <li key={e} className="text-xs leading-relaxed text-espresso/80">
                        • {e}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>

        {/* Strengths & Areas to Improve */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-cream-warm/70 border border-sage/45 p-6">
            <div className="flex items-center gap-2 text-sage-deep mb-3">
              <TrendingUp className="h-4 w-4" />
              <h2 className="font-display text-xl font-bold text-espresso">
                Strengths Demonstrated
              </h2>
            </div>
            <ul className="space-y-2.5">
              {report.strengths.map((s) => (
                <li key={s} className="text-sm leading-relaxed text-espresso/85">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-cream-warm/70 border border-cherry/35 p-6">
            <div className="flex items-center gap-2 text-cherry mb-3">
              <AlertCircle className="h-4 w-4" />
              <h2 className="font-display text-xl font-bold text-espresso">
                Areas to Improve
              </h2>
            </div>
            <ul className="space-y-2.5">
              {report.areasToImprove.map((a) => (
                <li key={a} className="text-sm leading-relaxed text-espresso/85">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Individual Teammate Feedback */}
        <section>
          <h2 className="font-display text-2xl font-extrabold text-espresso mb-4">
            Teammate Feedback
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {report.teammateFeedback.map((fb) => (
              <div
                key={fb.characterId}
                className="rounded-2xl bg-cream-warm/70 border border-espresso/10 p-5"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <p className="font-display text-base font-bold text-espresso">
                      {fb.name}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-warm">
                      {fb.role}
                    </p>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: fb.accent,
                      color: fb.accent === '#B98C22' ? '#1F1B18' : '#F5EEDC',
                    }}
                  >
                    Trust {fb.trustScore}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-espresso/82 mt-2">
                  &ldquo;{fb.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Key Decisions Recap */}
        <section>
          <h2 className="font-display text-2xl font-extrabold text-espresso mb-4">
            Decision &amp; Consequence Log
          </h2>
          <div className="space-y-3">
            {report.decisionRecap.map((dec, i) => (
              <div
                key={`${dec.stageId}-${i}`}
                className="rounded-2xl bg-cream-warm/65 border border-espresso/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-cobalt">
                    {dec.stageTitle} · {dec.timestamp} left
                    {dec.isFreeText ? ' · Custom response' : ''}
                  </p>
                  <p className="font-display text-lg font-bold text-espresso mt-0.5">
                    {dec.choiceLabel}
                  </p>
                  {dec.playerText && (
                    <p className="text-xs italic text-slate-warm mt-1">
                      You wrote: &ldquo;{dec.playerText}&rdquo;
                    </p>
                  )}
                  <p className="text-sm text-espresso/80 mt-1">
                    {dec.consequenceSummary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:justify-end shrink-0">
                  {dec.deltas.map((d) => (
                    <span
                      key={d}
                      className="rounded-full bg-cream border border-espresso/12 px-2.5 py-1 text-[11px] font-semibold text-espresso"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recommendations */}
        <section className="rounded-3xl bg-butter-soft/45 border border-espresso/10 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-cobalt mb-4">
            <Sparkles className="h-4 w-4" />
            <h2 className="font-display text-xl font-bold text-espresso">
              Recommended Next Steps
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {report.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl bg-cream border border-espresso/10 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-warm">
                    {rec.category}
                  </p>
                  <h3 className="font-display text-sm font-bold text-espresso mt-1">
                    {rec.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-espresso/75 mt-1.5">
                    {rec.reason}
                  </p>
                </div>
                {rec.availableNow ? (
                  <button
                    type="button"
                    onClick={onReplay}
                    className="text-left text-xs font-bold text-cobalt hover:underline cursor-pointer"
                  >
                    Replay now →
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-slate-warm">
                    Upcoming world
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
