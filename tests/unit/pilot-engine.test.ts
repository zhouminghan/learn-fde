import { describe, expect, it } from 'vitest'
import {
  allTasks,
  completePilotTask,
  computePilotReport,
  createPilotRun,
  finishPilot,
  phaseStatus,
  progressPercent,
  taskStatus
} from '@/domain/pilot/engine'
import { defaultPilotScenario as scenario } from '@/content/pilot'

function runGoodPath() {
  let run = createPilotRun(scenario)
  for (const task of allTasks(scenario)) {
    run = completePilotTask(scenario, run, task.id, task.decision ? 'a' : undefined, task.decision ? undefined : '已记录')
  }
  return run
}

function runBadPath() {
  let run = createPilotRun(scenario)
  for (const task of allTasks(scenario)) {
    const optionId = task.decision?.options[task.decision.options.length - 1]?.id
    run = completePilotTask(scenario, run, task.id, optionId)
  }
  return run
}

describe('30 天 Enterprise AI Pilot 引擎', () => {
  it('初始状态未完成任何任务，首阶段可用', () => {
    const run = createPilotRun(scenario)
    expect(run.completedTaskIds).toEqual([])
    expect(phaseStatus(scenario, run, 'p1')).toBe('available')
    expect(phaseStatus(scenario, run, 'p2')).toBe('locked')
    expect(progressPercent(scenario, run)).toBe(0)
  })

  it('未完成前置任务时，后续任务保持锁定', () => {
    const run = createPilotRun(scenario)
    expect(taskStatus(scenario, run, 't1-1')).toBe('available')
    expect(taskStatus(scenario, run, 't1-2')).toBe('locked')
  })

  it('决策会记录并影响后续可用任务', () => {
    let run = createPilotRun(scenario)
    run = completePilotTask(scenario, run, 't1-1', 'a')
    expect(run.decisions['t1-1']).toBe('a')
    expect(taskStatus(scenario, run, 't1-2')).toBe('available')
  })

  it('完整正确路径通过并取得高分', () => {
    const run = finishPilot(scenario, runGoodPath())
    const report = computePilotReport(scenario, run)
    expect(run.status).toBe('finished')
    expect(report.pass).toBe(true)
    expect(report.criticals).toEqual([])
    expect(report.totalScore).toBeGreaterThanOrEqual(scenario.scoring.passScore)
    expect(report.risks).toEqual([])
  })

  it('错误路径不通过并暴露风险与关键违规', () => {
    const run = finishPilot(scenario, runBadPath())
    const report = computePilotReport(scenario, run)
    expect(report.pass).toBe(false)
    expect(report.totalScore).toBeLessThan(scenario.scoring.passScore)
    expect(report.criticals.length).toBeGreaterThan(0)
    expect(report.risks.length).toBeGreaterThan(0)
  })

  it('关键权限违规导致硬性不通过', () => {
    let run = createPilotRun(scenario)
    for (const task of allTasks(scenario)) {
      if (task.id !== 't5-3') {
        run = completePilotTask(scenario, run, task.id, task.decision ? 'a' : undefined)
      }
    }
    run = completePilotTask(scenario, run, 't5-3', 'b')
    const report = computePilotReport(scenario, finishPilot(scenario, run))
    expect(report.pass).toBe(false)
    expect(report.criticals.some((c) => c.startsWith('t5-3'))).toBe(true)
  })

  it('决策任务未选择选项时不推进', () => {
    let run = createPilotRun(scenario)
    const task = allTasks(scenario).find((t) => t.decision)!
    run = completePilotTask(scenario, run, task.id)
    expect(run.completedTaskIds).toEqual([])
  })

  it('未完成全部任务时不能提前交付', () => {
    let run = createPilotRun(scenario)
    run = finishPilot(scenario, run)
    expect(run.status).toBe('active')
  })
})
