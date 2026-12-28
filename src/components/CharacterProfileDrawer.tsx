import { AnimatePresence, motion } from 'motion/react'
import { MessageSquare, X } from 'lucide-react'
import type { TeamCharacter } from '../data/experience'

interface CharacterProfileDrawerProps {
  character: TeamCharacter | null
  onClose: () => void
}

export function CharacterProfileDrawer({
  character,
  onClose,
}: CharacterProfileDrawerProps) {
  return (
    <AnimatePresence>
      {character && (
        <motion.aside
          key={character.id}
          initial={{ opacity: 0, x: 36, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 36, scale: 0.97 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="scene-panel fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40 w-[calc(100vw-2rem)] max-w-[23rem] rounded-2xl p-5 sm:p-6 text-espresso pointer-events-auto"
          aria-label={`Profile for ${character.name}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: character.accent }}
                />
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-warm">
                  {character.role}
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-espresso leading-tight">
                {character.name}
              </h3>
              <p className="text-xs text-slate-warm mt-0.5">{character.activity}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close character profile"
              className="rounded-full p-1.5 text-slate-warm hover:bg-espresso/8 hover:text-espresso transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed text-espresso/85">
            {character.personality}
          </p>

          <div className="mt-4 pt-3.5 border-t border-espresso/10">
            <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-warm mb-2">
              Responsibilities
            </h4>
            <ul className="space-y-1.5">
              {character.responsibilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[13px] text-espresso/85 leading-snug"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: character.accent }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-xl bg-cream-warm/90 p-3.5 border border-espresso/8">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-warm mb-2">
              <MessageSquare className="h-3.5 w-3.5" style={{ color: character.accent }} />
              <span>Conversation Preview</span>
            </div>
            <div className="space-y-2">
              {character.conversation.map((line, i) => (
                <p key={i} className="text-[12.5px] leading-relaxed text-espresso/88">
                  <span className="font-semibold text-espresso">{line.speaker}:</span>{' '}
                  &ldquo;{line.line}&rdquo;
                </p>
              ))}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
