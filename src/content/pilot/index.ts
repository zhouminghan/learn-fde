import type { PilotScenario } from '@/types/pilot'
import { enterprisePilotScenario } from './scenario'

export const pilotScenarios: PilotScenario[] = [enterprisePilotScenario]

export function pilotScenarioById(id: string): PilotScenario | undefined {
  return pilotScenarios.find((s) => s.id === id)
}

export const defaultPilotScenario = enterprisePilotScenario
