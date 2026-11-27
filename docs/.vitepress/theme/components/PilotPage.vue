<template>
  <div class="pilot">
    <p v-if="!loaded" class="pilot__loading">正在加载实验进度…</p>

    <template v-if="loaded">
    <header class="pilot__head">
      <p class="pilot__eyebrow">FDE 实战实验室</p>
      <h1>{{ scenario.title }}</h1>
      <p class="pilot__subtitle">{{ scenario.subtitle }}</p>
      <div class="pilot__head-actions">
        <span class="pilot__status" :class="{ 'pilot__status--done': allDone }">
          {{ run.status === 'finished' ? '已交付' : allDone ? '可交付' : '进行中' }}
        </span>
        <button type="button" class="pilot__btn" @click="reset">
          <RotateCcw :size="15" />重新开始
        </button>
      </div>
    </header>

    <div class="pilot__progress">
      <span :style="{ width: progress + '%' }"></span>
    </div>
    <p class="pilot__progress-label">
      已完成 {{ run.completedTaskIds.length }} / {{ tasks.length }} 个任务（{{ progress }}%）
    </p>

    <div class="pilot__layout">
      <aside class="pilot__pane pilot__pane--left">
        <section class="pilot__block">
          <h2>客户背景</h2>
          <p>{{ scenario.client }}</p>
          <p>{{ scenario.clientBackground }}</p>
        </section>

        <section class="pilot__block">
          <h2>利益相关者</h2>
          <details v-for="p in scenario.personas" :key="p.id" class="pilot__doc">
            <summary>{{ p.name }} · {{ p.role }}</summary>
            <ul>
              <li v-for="k in p.knowledge" :key="k">{{ k }}</li>
            </ul>
          </details>
        </section>

        <section class="pilot__block">
          <h2>评分维度（100 分）</h2>
          <ul>
            <li v-for="d in scenario.scoring.dimensions" :key="d.id">
              {{ d.label }}：{{ d.max }} 分
            </li>
          </ul>
        </section>
      </aside>

      <section class="pilot__pane pilot__pane--center">
        <div
          v-for="phase in scenario.phases"
          :key="phase.id"
          class="pilot__phase"
          :class="'pilot__phase--' + phaseState(phase.id)"
        >
          <header class="pilot__phase-head">
            <span class="pilot__phase-days">{{ phase.days }}</span>
            <h2>{{ phase.order }}. {{ phase.title }}</h2>
            <span class="pilot__phase-state">{{ phaseStateLabel(phase.id) }}</span>
          </header>
          <p class="pilot__phase-goal">{{ phase.goal }}</p>
          <p class="pilot__phase-deliverables">
            交付物：{{ phase.deliverables.join(' · ') }}
          </p>

          <div v-for="task in phase.tasks" :key="task.id" class="pilot__task">
            <div class="pilot__task-head">
              <span class="pilot__task-state" :class="'pilot__task-state--' + taskState(task.id)">
                {{ taskStateLabel(task.id) }}
              </span>
              <span class="pilot__task-title">{{ task.title }}</span>
              <span class="pilot__task-deliverable">{{ task.deliverable }}</span>
            </div>
            <p class="pilot__task-brief">{{ task.brief }}</p>

            <template v-if="taskState(task.id) === 'available'">
              <div v-if="task.decision" class="pilot__decision">
                <p class="pilot__decision-prompt">{{ task.decision.prompt }}</p>
                <label
                  v-for="opt in task.decision.options"
                  :key="opt.id"
                  class="pilot__option"
                  :class="{ 'pilot__option--selected': draft[task.id]?.optionId === opt.id }"
                >
                  <input
                    type="radio"
                    :name="'decision-' + task.id"
                    :value="opt.id"
                    :checked="draft[task.id]?.optionId === opt.id"
                    @change="draft[task.id] = { ...draft[task.id], optionId: opt.id }"
                  />
                  <span>{{ opt.label }}</span>
                </label>
              </div>
              <textarea
                v-if="task.deliverable"
                class="pilot__textarea"
                :placeholder="'记录 ' + task.deliverable + '（可选）'"
                :value="draft[task.id]?.text ?? ''"
                @input="draft[task.id] = { ...draft[task.id], text: ($event.target as HTMLTextAreaElement).value }"
              ></textarea>
              <button
                type="button"
                class="pilot__btn pilot__btn--primary"
                :disabled="task.decision ? !draft[task.id]?.optionId : false"
                @click="complete(task)"
              >
                <CheckCircle2 :size="15" />{{ task.decision ? '确认决策' : '保存并完成' }}
              </button>
            </template>

            <template v-else-if="taskState(task.id) === 'completed'">
              <div class="pilot__record">
                <p v-if="task.decision" class="pilot__record-line">
                  <strong>决策：</strong>{{ chosenLabel(task) }}
                </p>
                <p v-if="run.deliverables[task.id]" class="pilot__record-line">
                  <strong>{{ task.deliverable }}：</strong>{{ run.deliverables[task.id] }}
                </p>
              </div>
            </template>
          </div>
        </div>

        <button
          v-if="allDone && run.status !== 'finished'"
          type="button"
          class="pilot__btn pilot__btn--primary pilot__btn--finish"
          @click="finish"
        >
          <Award :size="15" />完成项目并生成交付报告
        </button>
      </section>

      <aside class="pilot__pane pilot__pane--right">
        <section class="pilot__block">
          <h2>当前得分</h2>
          <div v-for="d in scenario.scoring.dimensions" :key="d.id" class="pilot__score-row">
            <span>{{ d.label }}</span>
            <span>{{ scorePreview(d.id) }} / {{ d.max }}</span>
          </div>
        </section>

        <section v-if="run.risks.length" class="pilot__block">
          <h2>已识别风险</h2>
          <ul class="pilot__risks">
            <li v-for="r in run.risks" :key="r">
              <AlertTriangle :size="14" />
              {{ riskLabel(r) }}
            </li>
          </ul>
        </section>

        <section v-if="run.criticals.length" class="pilot__block">
          <h2>关键违规</h2>
          <ul class="pilot__criticals">
            <li v-for="c in run.criticals" :key="c">
              <XCircle :size="14" />
              {{ c }}
            </li>
          </ul>
        </section>

        <section v-if="report" class="pilot__block">
          <h2>交付报告</h2>
          <p class="pilot__verdict" :class="{ 'pilot__verdict--pass': report.pass }">{{ report.verdict }}</p>
          <p class="pilot__score-total">总分：{{ report.totalScore }} / {{ report.maxScore }}</p>
          <div v-if="report.risks.length" class="pilot__report-risks">
            <p v-for="r in report.risks" :key="r.id">
              <strong>{{ riskLabel(r.id) }}</strong>：{{ r.consequence }}
            </p>
          </div>
          <p class="pilot__deliverables-count">已记录交付物：{{ report.deliverableCount }} 份</p>
        </section>
      </aside>
    </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  RotateCcw,
  XCircle
} from '@lucide/vue'
import { defaultPilotScenario } from '@/content/pilot'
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
import { pilotRepo } from '@/storage'
import type { PilotReport, PilotRunState, PilotTask } from '@/types/pilot'

const scenario = defaultPilotScenario
const tasks = allTasks(scenario)
const run = ref<PilotRunState>(createPilotRun(scenario))
const draft = reactive<Record<string, { optionId?: string; text?: string }>>({})
const report = ref<PilotReport | null>(null)
const loaded = ref(false)

const allDone = computed(() => run.value.completedTaskIds.length === tasks.length)
const progress = computed(() => progressPercent(scenario, run.value))

onMounted(async () => {
  const saved = await pilotRepo.getPilotRun(scenario.id)
  if (saved) {
    run.value = saved
    if (saved.status === 'finished') report.value = computePilotReport(scenario, saved)
  }
  loaded.value = true
})

function phaseState(id: string) {
  return phaseStatus(scenario, run.value, id)
}

function phaseStateLabel(id: string) {
  const s = phaseState(id)
  return s === 'completed' ? '已完成' : s === 'in_progress' ? '进行中' : s === 'available' ? '可开始' : '未解锁'
}

function taskState(id: string) {
  return taskStatus(scenario, run.value, id)
}

function taskStateLabel(id: string) {
  const s = taskState(id)
  return s === 'completed' ? '已完成' : s === 'available' ? '可执行' : '待解锁'
}

function chosenLabel(task: PilotTask) {
  const optionId = run.value.decisions[task.id]
  return task.decision?.options.find((o) => o.id === optionId)?.label ?? '未记录'
}

function riskLabel(id: string) {
  const map: Record<string, string> = {
    vague_scope: '需求范围模糊',
    no_baseline: '缺少业务基线',
    budget_overrun: '预算超支',
    stale_kb: '知识库过期',
    permission_gap: '权限配置不合理',
    mcp_failure_unhandled: 'MCP 失败未处理',
    eval_below_target: '评测未达标',
    adoption_risk: '推广缺乏支撑'
  }
  return map[id] ?? id
}

function scorePreview(dimensionId: string) {
  const d = scenario.scoring.dimensions.find((x) => x.id === dimensionId)
  if (!d) return 0
  const raw = run.value.scores[dimensionId as keyof typeof run.value.scores] ?? 0
  return Math.max(0, Math.min(d.max, Math.round(d.max / 2 + (raw as number))))
}

async function complete(task: PilotTask) {
  const entry = draft[task.id]
  const next = completePilotTask(scenario, run.value, task.id, entry?.optionId, entry?.text)
  await pilotRepo.savePilotRun(next)
  run.value = next
  delete draft[task.id]
}

async function finish() {
  const next = finishPilot(scenario, run.value)
  await pilotRepo.savePilotRun(next)
  run.value = next
  report.value = computePilotReport(scenario, next)
}

async function reset() {
  const next = createPilotRun(scenario)
  await pilotRepo.savePilotRun(next)
  run.value = next
  report.value = null
  Object.keys(draft).forEach((k) => delete draft[k])
}
</script>

<style scoped>
.pilot {
  max-width: 1380px;
  margin: 0 auto;
  padding: 32px 24px 80px;
}

.pilot__loading {
  color: var(--vp-c-text-2);
}

.pilot__head {
  margin-bottom: 20px;
}

.pilot__eyebrow {
  margin: 0 0 6px;
  color: var(--lf-accent);
  font-size: 13px;
  font-weight: 700;
}

.pilot__head h1 {
  margin: 0 0 8px;
  font-size: 32px;
  letter-spacing: 0;
}

.pilot__subtitle {
  margin: 0 0 12px;
  color: var(--vp-c-text-2);
}

.pilot__head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pilot__status {
  font-size: 13px;
  font-weight: 600;
  color: var(--lf-warning);
}

.pilot__status--done {
  color: var(--lf-success);
}

.pilot__progress {
  height: 8px;
  border-radius: 999px;
  background: var(--vp-c-divider);
  overflow: hidden;
}

.pilot__progress span {
  display: block;
  height: 100%;
  background: var(--lf-brand);
  transition: width 0.25s ease;
}

.pilot__progress-label {
  margin: 6px 0 20px;
  color: var(--vp-c-text-3);
  font-size: 13px;
}

.pilot__layout {
  display: grid;
  grid-template-columns: 300px 1fr 320px;
  gap: 16px;
  align-items: start;
}

.pilot__pane {
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--lf-card-radius);
  background: var(--vp-c-bg-elv);
  padding: 16px;
  box-shadow: var(--lf-shadow-card);
}

.pilot__block + .pilot__block {
  margin-top: 20px;
}

.pilot__block h2 {
  margin: 0 0 10px;
  font-size: 15px;
  color: var(--lf-navy-text);
}

.pilot__block p,
.pilot__block li {
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.7;
}

.pilot__block ul {
  margin: 0;
  padding-left: 18px;
}

.pilot__doc {
  border-top: 1px solid var(--vp-c-divider);
  padding: 8px 0;
}

.pilot__doc summary {
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
}

.pilot__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.pilot__btn:hover:not(:disabled) {
  border-color: var(--lf-brand);
}

.pilot__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pilot__btn--primary {
  background: var(--lf-brand);
  border-color: var(--lf-brand);
  color: var(--lf-on-brand);
}

.pilot__btn--primary:hover:not(:disabled) {
  background: var(--lf-brand-hover);
  border-color: var(--lf-brand-hover);
}

.pilot__btn--finish {
  width: 100%;
  justify-content: center;
  margin-top: 8px;
}

.pilot__phase {
  border-top: 1px solid var(--vp-c-divider);
  padding: 16px 0;
}

.pilot__phase:first-child {
  border-top: 0;
  padding-top: 0;
}

.pilot__phase--locked {
  opacity: 0.55;
}

.pilot__phase-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pilot__phase-days {
  font-size: 12px;
  font-weight: 700;
  color: var(--lf-blue);
  white-space: nowrap;
}

.pilot__phase-head h2 {
  margin: 0;
  font-size: 17px;
  flex: 1;
}

.pilot__phase-state {
  font-size: 12px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.pilot__phase-goal {
  margin: 8px 0 4px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.pilot__phase-deliverables {
  margin: 0 0 10px;
  color: var(--vp-c-text-3);
  font-size: 12px;
}

.pilot__task {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 12px;
  margin-top: 10px;
  background: var(--vp-c-bg);
}

.pilot__task-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.pilot__task-state {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}

.pilot__task-state--completed {
  color: var(--lf-success);
  background: var(--lf-success-soft);
}

.pilot__task-state--available {
  color: var(--lf-brand-soft-text);
  background: var(--lf-brand-soft);
}

.pilot__task-state--locked {
  color: var(--vp-c-text-3);
  background: var(--vp-c-divider);
}

.pilot__task-title {
  font-weight: 650;
  font-size: 14px;
}

.pilot__task-deliverable {
  font-size: 12px;
  color: var(--lf-blue);
}

.pilot__task-brief {
  margin: 8px 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.pilot__decision {
  display: grid;
  gap: 8px;
}

.pilot__decision-prompt {
  margin: 0;
  font-weight: 600;
  color: var(--vp-c-text-1);
  font-size: 13px;
}

.pilot__option {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  cursor: pointer;
  font-size: 13px;
}

.pilot__option--selected {
  border-color: var(--lf-brand);
  background: var(--lf-brand-soft);
}

.pilot__option input {
  margin-top: 2px;
}

.pilot__textarea {
  width: 100%;
  min-height: 72px;
  margin: 10px 0;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-size: 13px;
  resize: vertical;
}

.pilot__record {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 7px;
  background: var(--lf-success-soft);
}

.pilot__record-line {
  margin: 0 0 4px;
  font-size: 13px;
}

.pilot__record-line:last-child {
  margin-bottom: 0;
}

.pilot__score-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 4px 0;
  border-bottom: 1px dashed var(--vp-c-divider);
}

.pilot__risks li,
.pilot__criticals li {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 6px;
}

.pilot__risks li svg {
  color: var(--lf-warning);
  flex-shrink: 0;
  margin-top: 2px;
}

.pilot__criticals li svg {
  color: var(--lf-danger);
  flex-shrink: 0;
  margin-top: 2px;
}

.pilot__verdict {
  font-weight: 650;
  color: var(--lf-danger);
}

.pilot__verdict--pass {
  color: var(--lf-success);
}

.pilot__score-total {
  font-size: 20px;
  font-weight: 700;
  color: var(--lf-navy-text);
}

.pilot__report-risks p {
  margin: 6px 0;
}

.pilot__deliverables-count {
  color: var(--vp-c-text-3);
}

@media (max-width: 1100px) {
  .pilot__layout {
    grid-template-columns: 1fr;
  }

  .pilot__pane--left,
  .pilot__pane--right {
    order: 2;
  }

  .pilot__pane--center {
    order: 1;
  }
}
</style>
