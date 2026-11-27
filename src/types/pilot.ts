export type PilotScoreDimension =
  | 'discovery'
  | 'analysis'
  | 'solution'
  | 'engineering'
  | 'evaluation'
  | 'delivery'
  | 'adoption'

export interface PilotDecisionOption {
  id: string
  label: string
  rationale: string
  impacts: Partial<Record<PilotScoreDimension, number>>
  risks?: string[]
  critical?: boolean
}

export interface PilotDecision {
  id: string
  prompt: string
  options: PilotDecisionOption[]
}

export interface PilotTask {
  id: string
  phaseId: string
  title: string
  deliverable: string
  brief: string
  prerequisiteTaskIds: string[]
  decision?: PilotDecision
}

export interface PilotPhase {
  id: string
  order: number
  days: string
  title: string
  goal: string
  deliverables: string[]
  tasks: PilotTask[]
}

export interface PilotPersona {
  id: string
  name: string
  role: string
  knowledge: string[]
}

export interface PilotScenario {
  id: string
  title: string
  subtitle: string
  client: string
  clientBackground: string
  personas: PilotPersona[]
  phases: PilotPhase[]
  scoring: {
    dimensions: { id: PilotScoreDimension; label: string; max: number }[]
    total: number
    passScore: number
  }
  riskLabels: Record<string, string>
  riskConsequences: Record<string, string>
}

export interface PilotRunState {
  scenarioId: string
  status: 'active' | 'finished'
  completedTaskIds: string[]
  decisions: Record<string, string>
  deliverables: Record<string, string>
  scores: Partial<Record<PilotScoreDimension, number>>
  risks: string[]
  criticals: string[]
  startedAt: string
  updatedAt: string
  finishedAt?: string
}

export interface PilotDimensionResult {
  id: PilotScoreDimension
  label: string
  score: number
  max: number
}

export interface PilotReport {
  totalScore: number
  maxScore: number
  pass: boolean
  verdict: string
  dimensions: PilotDimensionResult[]
  risks: { id: string; consequence: string }[]
  criticals: string[]
  deliverableCount: number
}
