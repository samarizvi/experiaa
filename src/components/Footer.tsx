import { Container } from './Container'
import { ExperiaLogo } from './ExperiaLogo'
import { EXPERIENCE_CATEGORIES, NAV_LINKS } from '../data/landing'

export function Footer() {
  return (
    <footer className="bg-deep-plum text-light-cream">
      <Container>
        <div className="editorial-rule-light" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 py-14 lg:py-16">
          {/* Brand column */}
          <div className="md:col-span-5">
            <a
              href="#top"
              className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-chalk"
              aria-label="Back to top"
            >
              <ExperiaLogo tone="light" />
            </a>
            <p className="mt-4 font-display italic text-[1.12rem] text-chalk/90">
              Experience. Experiment. Evolve.
            </p>
            <p className="mt-3 max-w-[24rem] text-[0.9rem] leading-[1.68] text-light-cream/65">
              An AI-powered experiential learning platform crafted around
              realistic workplace simulations and reflective growth.
            </p>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-[0.72rem] uppercase tracking-[0.2em] text-chalk/75 mb-5">
              Navigation
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#top"
                  className="text-[0.92rem] text-light-cream/75 transition-colors hover:text-light-cream"
                >
                  Overview
                </a>
              </li>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-[0.92rem] text-light-cream/75 transition-colors hover:text-light-cream"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#get-started"
                  className="text-[0.92rem] text-light-cream/75 transition-colors hover:text-light-cream"
                >
                  Get Started
                </a>
              </li>
            </ul>
          </div>

          {/* Disciplines column */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-[0.72rem] uppercase tracking-[0.2em] text-chalk/75 mb-5">
              Experiences
            </h3>
            <ul className="space-y-3">
              {EXPERIENCE_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <a
                    href="#explore"
                    className="text-[0.92rem] text-light-cream/75 transition-colors hover:text-light-cream"
                  >
                    {cat.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="editorial-rule-light" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-7 text-[0.8rem] text-light-cream/55">
          <p>&copy; {new Date().getFullYear()} Experia. All rights reserved.</p>
          <p className="tracking-[0.06em]">Foundation &amp; Landing Edition</p>
        </div>
      </Container>
    </footer>
  )
}
