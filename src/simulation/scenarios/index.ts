import type { ScenarioConfig } from '../types'
import { STARTUP_UNDER_PRESSURE } from './startupUnderPressure'

/**
 * Central registry for Experia simulation scenarios.
 * Future worlds (Hospital on a Critical Day, The Event Crisis,
 * The Difficult Conversation) plug into the exact same engine here.
 */
export const SCENARIO_REGISTRY: Record<string, ScenarioConfig> = {
  [STARTUP_UNDER_PRESSURE.id]: STARTUP_UNDER_PRESSURE,
}

export const DEFAULT_SCENARIO_ID = STARTUP_UNDER_PRESSURE.id

export function getScenarioById(id?: string): ScenarioConfig {
  if (id && SCENARIO_REGISTRY[id]) {
    return SCENARIO_REGISTRY[id]
  }
  return STARTUP_UNDER_PRESSURE
}
