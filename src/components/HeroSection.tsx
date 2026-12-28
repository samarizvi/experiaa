import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { Container } from './Container'
import heroImage from '../assets/hero-collab.jpg'

const PILLARS = [
  { index: '01', word: 'Experience' },
  { index: '02', word: 'Experiment' },
  { index: '03', word: 'Evolve' },
]

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-light-cream pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      <Container>
        {/* Top editorial eyebrow bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-deep-plum/14 pb-5 mb-12 lg:mb-16"
        >
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 bg-amaranth" aria-hidden="true" />
            <span className="text-[0.74rem] uppercase tracking-[0.2em] text-deep-plum/70">
              AI-Powered Experiential Learning
            </span>
          </div>
          <p className="font-display italic text-[1.1rem] text-deep-plum/75">
            Experience. Experiment. Evolve.
          </p>
        </motion.div>

        {/* Main asymmetric hero grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Copy column */}
          <div className="lg:col-span-5 flex flex-col">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.78, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(2.9rem,5.2vw,4.6rem)] leading-[1.03] tracking-[-0.02em] text-deep-plum"
            >
              Learn the craft of{' '}
              <em className="italic font-normal text-amaranth">real</em> decisions
              before the moment arrives.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 max-w-[34rem] text-[1.04rem] leading-[1.68] text-deep-plum/78"
            >
              Experia places you inside realistic workplace simulations where
              judgment, communication, and consequence matter. Practice
              navigating complex scenarios without waiting for real-world
              mistakes.
            </motion.p>

            {/* Primary & secondary links */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              <a
                href="#explore"
                className="inline-flex items-center gap-2.5 bg-amaranth px-7 py-3.5 text-[0.92rem] font-medium tracking-[0.02em] text-light-cream transition-colors duration-200 hover:bg-amaranth-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-plum focus-visible:ring-offset-2 focus-visible:ring-offset-light-cream"
              >
                Explore Experiences
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
              </a>

              <a
                href="#how-it-works"
                className="group inline-flex items-center gap-2 border-b border-deep-plum/30 pb-1 text-[0.92rem] tracking-[0.015em] text-deep-plum/85 transition-colors hover:border-amaranth hover:text-amaranth"
              >
                How It Works
                <ArrowDown
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                  strokeWidth={1.6}
                />
              </a>
            </motion.div>

            {/* Editorial triad baseline */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.44 }}
              className="mt-12 lg:mt-16 pt-6 border-t border-deep-plum/14 grid grid-cols-3 gap-4"
            >
              {PILLARS.map((pillar) => (
                <div key={pillar.index} className="flex flex-col gap-1">
                  <span className="text-[0.7rem] tracking-[0.16em] text-pomelo-olive font-medium">
                    {pillar.index}
                  </span>
                  <span className="font-display text-[1.22rem] text-deep-plum/90">
                    {pillar.word}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Visual composition column */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 relative"
          >
            {/* Subtle chalk architectural backdrop offset */}
            <div
              className="hidden sm:block absolute -top-4 -right-4 w-full h-full border border-pomelo-olive/40 bg-chalk/35 pointer-events-none"
              aria-hidden="true"
            />

            <figure className="relative m-0 bg-chalk/40 p-2.5 sm:p-3.5 border border-deep-plum/12">
              <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden bg-deep-plum/10">
                <img
                  src={heroImage}
                  alt="Four colleagues collaborating thoughtfully around a warm oak table in a sunlit architectural studio"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-deep-plum/28 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              </div>

              {/* Grounded editorial caption strip */}
              <figcaption className="mt-3 sm:mt-3.5 flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2 w-2 bg-brook-green border border-deep-plum/20"
                    aria-hidden="true"
                  />
                  <span className="text-[0.76rem] uppercase tracking-[0.16em] text-deep-plum/75">
                    Collaborative Scenario Studio
                  </span>
                </div>
                <span className="font-display italic text-[0.98rem] text-deep-plum/70">
                  Real teams. Ambiguous briefs. Meaningful judgment.
                </span>
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </Container>
    </section>
  )
}
