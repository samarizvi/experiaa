import { Container } from './Container'
import { Reveal } from './Reveal'
import { EXPERIENCE_CATEGORIES, type ExperienceCategory } from '../data/landing'

import businessImg from '../assets/cat-business.jpg'
import healthcareImg from '../assets/cat-healthcare.jpg'
import eventsImg from '../assets/cat-events.jpg'
import communicationImg from '../assets/cat-communication.jpg'

const CATEGORY_IMAGES: Record<ExperienceCategory['id'], string> = {
  'business-entrepreneurship': businessImg,
  'healthcare-operations': healthcareImg,
  'events-management': eventsImg,
  'communication-workplace': communicationImg,
}

const ACCENT_STYLES: Record<ExperienceCategory['accent'], string> = {
  amaranth: 'bg-amaranth',
  'brook-green': 'bg-brook-green',
  'pomelo-olive': 'bg-pomelo-olive',
  'thulian-pink': 'bg-thulian-pink',
}

export function ExploreSection() {
  return (
    <section
      id="explore"
      className="relative bg-light-cream py-[clamp(4.5rem,8vw,7.75rem)]"
    >
      <Container>
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <div className="max-w-[40rem]">
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-8 bg-amaranth" aria-hidden="true" />
                <span className="text-[0.74rem] uppercase tracking-[0.2em] text-deep-plum/70">
                  Explore Experiences
                </span>
              </div>
              <h2 className="font-display text-[clamp(2.35rem,4.2vw,3.6rem)] leading-[1.08] text-deep-plum">
                Four worlds of{' '}
                <em className="italic font-normal text-amaranth">realistic</em>{' '}
                workplace practice.
              </h2>
            </div>

            <p className="max-w-[26rem] text-[0.98rem] leading-[1.68] text-deep-plum/74">
              Curated simulation disciplines covering the judgment calls,
              human dynamics, and operational pressures people actually face.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-12 gap-y-14 lg:gap-y-16">
          {EXPERIENCE_CATEGORIES.map((category, idx) => (
            <Reveal key={category.id} delay={(idx % 2) * 0.1}>
              <article className="group flex flex-col h-full border-b border-deep-plum/16 pb-8">
                {/* Editorial image frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-chalk/55 border border-deep-plum/12 mb-6">
                  <img
                    src={CATEGORY_IMAGES[category.id]}
                    alt={category.imageAlt}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                {/* Metadata row */}
                <div className="flex items-center justify-between gap-4 mb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 ${ACCENT_STYLES[category.accent]}`}
                      aria-hidden="true"
                    />
                    <span className="text-[0.72rem] uppercase tracking-[0.18em] text-deep-plum/65">
                      Discipline {category.index}
                    </span>
                  </div>
                  <span className="text-[0.76rem] tracking-[0.06em] text-pomelo-olive font-medium">
                    {category.sampleContext}
                  </span>
                </div>

                {/* Title & subtitle */}
                <h3 className="font-display text-[1.95rem] sm:text-[2.1rem] leading-[1.14] text-deep-plum mb-2">
                  {category.title}
                </h3>
                <p className="font-display italic text-[1.08rem] text-deep-plum/72 mb-4">
                  {category.subtitle}
                </p>

                {/* Description */}
                <p className="text-[0.96rem] leading-[1.68] text-deep-plum/76 max-w-[36rem]">
                  {category.description}
                </p>

                {/* Honest phase note */}
                <div className="mt-auto pt-6 flex items-center gap-2 text-[0.8rem] tracking-[0.08em] uppercase text-deep-plum/55">
                  <span className="h-px w-5 bg-deep-plum/25" aria-hidden="true" />
                  <span>Simulation track preview</span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
