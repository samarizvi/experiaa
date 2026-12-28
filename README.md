# Experia

**Experience. Experiment. Evolve.**

Experia is an experiential learning platform prototype built around realistic, interactive workplace simulations.

## What Is Implemented

- **Interactive 3D Landing Page (`/`)**
  - Real-time 3D collaborative startup office built with React Three Fiber and Three.js (scroll-linked camera choreography, mouse parallax, dynamic lighting shifts, and stylized articulated characters with idle animations).
  - Six connected story scenes: Hero, Meet the People (interactive character profiles), The Crisis, Interactive Decision Preview, Explore Four Worlds (click/tap selection with keyboard accessibility), and Closing CTA.
  - WebGL error boundary fallback and clean branded loading backdrop (`prefers-reduced-motion` respected).
- **Playable Simulation Engine (`/simulate` & `/simulate/startup-under-pressure`)**
  - Reusable, scenario-agnostic engine in `src/simulation/` supporting difficulty selection (`Beginner`, `Intermediate`, `Advanced`), branching stages, mission objectives, resource/metric tracking, and a transparent rubric-based **Growth Report** with replay support.
  - First playable scenario: **Startup Under Pressure** (Project Lead role with three distinct teammates: Arjun Rao, Elena Morales, and Noah Lindqvist).
  - Teammate interactions are **scripted and contextual**, reacting to your prior decisions, current metrics, and conversation history, alongside **free-text decision classification** with clarification prompts for ambiguous inputs.
  - Other three worlds (*Hospital on a Critical Day*, *The Event Crisis*, *The Difficult Conversation*) are currently available as landing-page previews.

## Tech Stack

- React 19, Vite 6, TypeScript 5
- Tailwind CSS v4
- React Router v7
- Three.js, React Three Fiber, Drei
- Motion for React & Lucide React

## Getting Started

```bash
npm install
npm run dev      # Start frontend dev server
npm run build    # Type-check (tsc -b) and build production bundle
npm run preview  # Preview production build locally
```

## Project Structure

- `src/pages/` — `LandingPage.tsx`, `SimulationPage.tsx`
- `src/components/` — shared UI, `ScrollToTop.tsx`, 3D scene (`three/`), and simulation views (`simulation/`)
- `src/simulation/` — reusable engine, types, evaluator, scripted provider interface, and scenario configs
- `src/data/` — landing-page story data
- `src/assets/` — editorial photography previews
