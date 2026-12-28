import { Compass, GitBranch, MessageSquareText } from 'lucide-react'
import { Container } from './Container'
import { Reveal } from './Reveal'
import { PROCESS_STEPS } from '../data/landing'

const STEP_ICONS = [Compass, GitBranch, MessageSquareText]

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative bg-chalk/40 border-y border-deep-plum/12 py-[clamp(4.5rem,8vw,7.5rem)]"
    >
      <Container>
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 lg:mb-20">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-8 bg-amaranth" aria-hidden="true" />
                <span className="text-[0.74rem] uppercase tracking-[0.2em] text-deep-plum/70">
                  How It Works
                </span>
              </div>
              <h2 className="font-display text-[clamp(2.35rem,4.2vw,3.6rem)] leading-[1.08] text-deep-plum">
                A thoughtful rhythm built around{' '}
                <em className="italic font-normal text-amaranth">deliberate</em>{' '}
                practice.
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pl-8">
              <p className="text-[1rem] leading-[1.7] text-deep-plum/76">
                Rather than passive videos or multiple-choice quizzes, every
                Experia simulation unfolds in three grounded stages designed to
                sharpen how you think under real conditions.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="editorial-rule mb-0" />

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-deep-plum/14">
          {PROCESS_STEPS.map((step, idx) => {
            const Icon = STEP_ICONS[idx]
            return (
              <Reveal
                key={step.number}
                delay={idx * 0.08}
                className="flex flex-col justify-between py-10 md:py-12 md:px-8 first:md:pl-0 last:md:pr-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-10">
                    <span className="font-display text-[3.1rem] leading-none text-deep-plum/30 tracking-[-0.02em]">
                      {step.number}
                    </span>
                    <span className="inline-flex h-11 w-11 items-center justify-center border border-deep-plum/18 bg-light-cream/80 text-deep-plum">
                      <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.45} />
                    </span>
                  </div>

                  <p className="text-[0.72rem] uppercase tracking-[0.18em] text-amaranth mb-3">
                    {step.label}
                  </p>

                  <h3 className="font-display text-[1.95rem] leading-[1.15] text-deep-plum mb-4">
                    {step.title}
                  </h3>

                  <p className="text-[0.97rem] leading-[1.7] text-deep-plum/76">
                    {step.description}
                  </p>
                </div>

                <div className="mt-10 pt-5 border-t border-deep-plum/10">
                  <p className="font-display italic text-[1.02rem] text-deep-plum/68">
                    {step.detail}
                  </p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
