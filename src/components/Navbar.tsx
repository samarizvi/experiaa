import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Container } from './Container'
import { ExperiaLogo } from './ExperiaLogo'
import { NAV_LINKS } from '../data/landing'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? 'bg-light-cream/95 border-b border-deep-plum/12 backdrop-blur-xs'
          : 'bg-light-cream border-b border-deep-plum/8'
      }`}
    >
      <Container>
        <nav
          aria-label="Primary navigation"
          className="flex h-[4.75rem] items-center justify-between gap-6"
        >
          <a
            href="#top"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-amaranth focus-visible:ring-offset-4 focus-visible:ring-offset-light-cream"
            aria-label="Experia home"
          >
            <ExperiaLogo tone="dark" />
          </a>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-10">
            <ul className="flex items-center gap-9">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="group relative py-1 text-[0.9rem] tracking-[0.02em] text-deep-plum/80 transition-colors duration-200 hover:text-deep-plum"
                  >
                    {link.label}
                    <span className="absolute bottom-0 left-0 h-px w-0 bg-amaranth transition-all duration-300 group-hover:w-full" />
                  </a>
                </li>
              ))}
            </ul>

            <a
              href="#get-started"
              className="inline-flex items-center gap-2 bg-amaranth px-5 py-2.5 text-[0.875rem] font-medium tracking-[0.025em] text-light-cream transition-colors duration-200 hover:bg-amaranth-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-plum focus-visible:ring-offset-2 focus-visible:ring-offset-light-cream"
            >
              Get Started
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center p-2 text-deep-plum border border-deep-plum/18 transition-colors hover:border-amaranth hover:text-amaranth"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            )}
          </button>
        </nav>
      </Container>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-deep-plum/12 bg-light-cream md:hidden"
          >
            <Container className="py-6 flex flex-col gap-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-[1.05rem] text-deep-plum/85 hover:text-amaranth transition-colors border-b border-deep-plum/8 pb-3"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#get-started"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 bg-amaranth px-5 py-3 text-[0.95rem] font-medium text-light-cream hover:bg-amaranth-dark transition-colors mt-1"
              >
                Get Started
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
              </a>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
