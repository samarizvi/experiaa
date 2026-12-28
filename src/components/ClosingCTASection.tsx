import { ArrowUpRight } from 'lucide-react'
import { Container } from './Container'
import { Reveal } from './Reveal'

export function ClosingCTASection() {
  return (
    <section
      id="get-started"
      className="relative bg-deep-plum text-light-cream py-[clamp(5rem,9vw,8.25rem)] overflow-hidden"
    >
      {/* Subtle architectural hairline frame */}
      <div
        className="pointer-events-none absolute inset-x-6 sm:inset-x-10 lg:inset-x-14 top-8 bottom-8 border border-light-cream/8"
        aria-hidden="true"
      />

      <Container className="relative">
        <Reveal>
          <div className="mx-auto max-w-[46rem] text-center">
            <div className="inline-flex items-center gap-3 mb-7">
              <span className="h-px w-7 bg-thulian-pink/70" aria-hidden="true" />
              <span className="text-[0.74rem] uppercase tracking-[0.22em] text-chalk/85">
                Experience. Experiment. Evolve.
              </span>
              <span className="h-px w-7 bg-thulian-pink/70" aria-hidden="true" />
            </div>

            <h2 className="font-display text-[clamp(2.6rem,5.2vw,4.35rem)] leading-[1.06] tracking-[-0.015em] text-light-cream">
              Experience learning{' '}
              <em className="italic font-normal text-thulian-pink">
                differently.
              </em>
            </h2>

            <p className="mx-auto mt-7 max-w-[34rem] text-[1.03rem] leading-[1.72] text-light-cream/78">
              Step into realistic scenarios, test your instincts without fear,
              and build the quiet confidence that only comes from doing the work
              yourself.
            </p>

            <div className="mt-11 flex flex-col sm:flex-row items-center justify-center gap-5">
              <a
                href="#explore"
                className="inline-flex items-center gap-2.5 bg-amaranth px-8 py-3.5 text-[0.92rem] font-medium tracking-[0.025em] text-light-cream transition-colors duration-200 hover:bg-thulian-pink hover:text-deep-plum focus:outline-none focus-visible:ring-2 focus-visible:ring-chalk focus-visible:ring-offset-2 focus-visible:ring-offset-deep-plum"
              >
                Explore Experiences
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
              </a>

              <a
                href="#how-it-works"
                className="border-b border-light-cream/35 pb-1 text-[0.92rem] tracking-[0.02em] text-light-cream/82 transition-colors hover:border-chalk hover:text-chalk"
              >
                Revisit How It Works
              </a>
            </div>

            <p className="mt-9 text-[0.78rem] tracking-[0.08em] text-chalk/62">
              Interactive simulation studio &amp; enrollment opening in the next phase.
            </p>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
