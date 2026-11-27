import type {
  PilotPhase,
  PilotReport,
  PilotRunState,
  PilotScenario,
  PilotTask
} from '@/types/pilot'

export type PhaseStatus = 'locked' | 'available' | 'in_progress' | 'completed'
export type TaskStatus = 'locked' | 'available' | 'completed'

export function createPilotRun(scenario: PilotScenario): PilotRunState {
  return {
    scenarioId: scenario.id,
    status: 'active',
    completedTaskIds: [],
    decisions: {},
    deliverables: {},
    scores: {},
    risks: [],
    criticals: [],
    startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
}

export function allTasks(scenario: PilotScenario): PilotTask[] {
  return scenario.phases.flatMap((p) => p.tasks)
}

export function phaseOf(scenario: PilotScenario, phaseId: string): PilotPhase | undefined {
  return scenario.phases.find((p) => p.id === phaseId)
}

export function taskOf(scenario: PilotScenario, taskId: string): PilotTask | undefined {
  return allTasks(scenario).find((t) => t.id === taskId)
}

export function phaseStatus(scenario: PilotScenario, state: PilotRunState, phaseId: string): PhaseStatus {
  const phase = phaseOf(scenario, phaseId)
  if (!phase) return 'locked'
  const phaseTaskIds = phase.tasks.map((t) => t.id)
  const done = phaseTaskIds.filter((id) => state.completedTaskIds.includes(id)).length
  if (done === phaseTaskIds.length) return 'completed'
  if (done > 0) return 'in_progress'
  if (phase.order === 1) return 'available'
  const previous = scenario.phases.find((p) => p.order === phase.order - 1)
  if (!previous) return 'available'
  const previousDone = previous.tasks.every((t) => state.completedTaskIds.includes(t.id))
  return previousDone ? 'available' : 'locked'
}

export function taskStatus(scenario: PilotScenario, state: PilotRunState, taskId: string): TaskStatus {
  const task = taskOf(scenario, taskId)
  if (!task) return 'locked'
  if (state.completedTaskIds.includes(taskId)) return 'completed'
  const phase = phaseStatus(scenario, state, task.phaseId)
  if (phase === 'locked') return 'locked'
  const prerequisitesDone = task.prerequisiteTaskIds.every((id) => state.completedTaskIds.includes(id))
  return prerequisitesDone ? 'available' : 'locked'
}

export function availableTaskIds(scenario: PilotScenario, state: PilotRunState): string[] {
  return allTasks(scenario)
    .filter((t) => taskStatus(scenario, state, t.id) === 'available')
    .map((t) => t.id)
}

export function completePilotTask(
  scenario: PilotScenario,
  state: PilotRunState,
  taskId: string,
  optionId?: string,
  deliverableText?: string
): PilotRunState {
  const task = taskOf(scenario, taskId)
  if (!task || taskStatus(scenario, state, taskId) !== 'available') return state

  const completedTaskIds = [...state.completedTaskIds, taskId]
  const decisions = { ...state.decisions }
  const deliverables = { ...state.deliverables }
  const scores = { ...state.scores }
  const risks = new Set(state.risks)
  const criticals = new Set(state.criticals)

  if (task.decision) {
    const option = task.decision.options.find((o) => o.id === optionId)
    if (!option) return state
    decisions[taskId] = option.id
    for (const [dimension, delta] of Object.entries(option.impacts)) {
      scores[dimension as keyof typeof scores] =
        (scores[dimension as keyof typeof scores] ?? 0) + (delta as number)
    }
    for (const risk of option.risks ?? []) risks.add(risk)
    if (option.critical) criticals.add(`${task.id}:${option.id}`)
  }

  if (deliverableText && deliverableText.trim()) {
    deliverables[taskId] = deliverableText.trim()
  }

  return {
    ...state,
    completedTaskIds,
    decisions,
    deliverables,
    scores,
    risks: [...risks],
    criticals: [...criticals],
    updatedAt: new Date().toISOString()
  }
}

export function finishPilot(scenario: PilotScenario, state: PilotRunState): PilotRunState {
  if (state.status === 'finished') return state
  const allDone = allTasks(scenario).every((t) => state.completedTaskIds.includes(t.id))
  if (!allDone) return state
  return { ...state, status: 'finished', finishedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
}

export function computePilotReport(scenario: PilotScenario, state: PilotRunState): PilotReport {
  const dimensions = scenario.scoring.dimensions.map((d) => {
    const raw = state.scores[d.id] ?? 0
    const base = d.max / 2
    const score = Math.max(0, Math.min(d.max, Math.round(base + raw)))
    return { id: d.id, label: d.label, score, max: d.max }
  })
  const totalScore = dimensions.reduce((sum, d) => sum + d.score, 0)
  const pass = totalScore >= scenario.scoring.passScore && state.criticals.length === 0
  const verdict = state.criticals.length > 0
    ? '未通过：存在关键风险（安全、权限或数据保护）'
    : pass
      ? `通过：总分 ${totalScore}（合格线 ${scenario.scoring.passScore}）`
      : `未通过：总分 ${totalScore}（合格线 ${scenario.scoring.passScore}）`

  return {
    totalScore,
    maxScore: scenario.scoring.total,
    pass,
    verdict,
    dimensions,
    risks: state.risks.map((id) => ({ id, consequence: scenario.riskConsequences[id] ?? '影响后续交付环节' })),
    criticals: state.criticals,
    deliverableCount: Object.keys(state.deliverables).length
  }
}

export function progressPercent(scenario: PilotScenario, state: PilotRunState): number {
  const total = allTasks(scenario).length
  if (total === 0) return 0
  return Math.round((state.completedTaskIds.length / total) * 100)
}
