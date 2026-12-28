import { Component, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import type { CharacterId, WorldExperience } from '../../data/experience'
import { ExperiaOfficeScene } from './ExperiaOfficeScene'
import heroFallback from '../../assets/hero-collab.jpg'

interface SceneCanvasProps {
  scrollProgress: number
  selectedCharacter: CharacterId | null
  onSelectCharacter: (id: CharacterId) => void
  onHoverCharacter: (id: CharacterId | null) => void
  activeWorld: WorldExperience | null
  decisionMood: 'calm' | 'urgent' | 'bold' | null
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function SceneFallback() {
  return (
    <div className="relative h-full w-full bg-cream-warm overflow-hidden">
      <img
        src={heroFallback}
        alt="Experia collaborative studio environment"
        className="h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-cream via-cream/35 to-cream/55" />
    </div>
  )
}

function SceneLoadingBackdrop() {
  return (
    <div
      className="relative h-full w-full bg-cream overflow-hidden flex items-end justify-end p-6 sm:p-8"
      aria-live="polite"
      aria-label="Loading Experia 3D workspace"
    >
      <div className="inline-flex items-center gap-2.5 rounded-full bg-cream-warm/90 border border-espresso/10 px-3.5 py-1.5 text-[11px] font-semibold text-espresso/75">
        <span className="h-2 w-2 rounded-full bg-cobalt animate-pulse" />
        <span>Loading Experia studio…</span>
      </div>
    </div>
  )
}

export function SceneCanvas(props: SceneCanvasProps) {
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="fixed inset-0 z-0 bg-cream">
      <CanvasErrorBoundary fallback={<SceneFallback />}>
        <Suspense fallback={<SceneLoadingBackdrop />}>
          <Canvas
            shadows="percentage"
            dpr={[1, 1.75]}
            camera={{ position: [0.25, 2.9, 8.9], fov: 40, near: 0.2, far: 45 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <ExperiaOfficeScene {...props} reducedMotion={reducedMotion} />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  )
}
