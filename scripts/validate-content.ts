import { loadAllQuestions } from '../src/content'
import {
  validateBlueprint,
  validateQuestionBank
} from '../src/domain/exam/exam-validator'
import { curriculum, examBlueprint } from '../src/content'

const questions = loadAllQuestions()
const errors = validateQuestionBank(questions)
const blueprintErrors = validateBlueprint(examBlueprint)

// 课程元数据校验：稳定唯一 ID、唯一路由、模块/知识域/课程引用完整性。
const allLessonIds = curriculum.lessons.map((l) => l.id)
const lessonIds = new Set(allLessonIds)
if (lessonIds.size !== allLessonIds.length) {
  const seen = new Set<string>()
  for (const id of allLessonIds) {
    if (seen.has(id)) errors.push(`课程 ID 重复：${id}`)
    seen.add(id)
  }
}
const lessonPaths = new Set<string>()
const moduleIds = new Set(curriculum.modules.map((m) => m.id))
const domainIds = new Set(curriculum.domains.map((d) => d.id))
for (const lesson of curriculum.lessons) {
  if (lessonPaths.has(lesson.path)) errors.push(`课程路由重复：${lesson.path}`)
  lessonPaths.add(lesson.path)
  if (!moduleIds.has(lesson.moduleId)) errors.push(`${lesson.id}: moduleId 不存在（${lesson.moduleId}）`)
  for (const domainId of lesson.domainIds) {
    if (!domainIds.has(domainId)) errors.push(`${lesson.id}: domainId 不存在（${domainId}）`)
  }
  for (const refId of [...(lesson.prerequisites ?? []), ...(lesson.relatedLessonIds ?? [])]) {
    if (!lessonIds.has(refId)) errors.push(`${lesson.id}: 引用了不存在的课程（${refId}）`)
  }
  if (lesson.sourceType === 'anthropic' && !lesson.sourceAccess) {
    errors.push(`${lesson.id}: Anthropic 课程需标注 sourceAccess`)
  }
}

const published = questions.filter((q) => q.status === 'published' && q.examEligible !== false)
const domainCounts = new Map<string, number>()
const typeCounts = { single: 0, multiple: 0 }
for (const q of published) {
  domainCounts.set(q.domainId, (domainCounts.get(q.domainId) ?? 0) + 1)
  typeCounts[q.type] += 1
}

let failed = false

if (errors.length > 0) {
  failed = true
  console.error('题目校验失败：')
  for (const error of errors.slice(0, 100)) console.error(`  - ${error}`)
}

if (blueprintErrors.length > 0) {
  failed = true
  console.error('考试蓝图校验失败：')
  for (const error of blueprintErrors) console.error(`  - ${error}`)
}

console.log(`已发布题目：${published.length} 道（单选 ${typeCounts.single}，多选 ${typeCounts.multiple}）`)
for (const target of examBlueprint.domainTargets) {
  const available = published.filter(
    (q) => q.domainId === target.domainId && q.type === 'single'
  ).length
  const multipleAvailable = published.filter(
    (q) => q.domainId === target.domainId && q.type === 'multiple'
  ).length
  const ok = available >= target.singleCount && multipleAvailable >= target.multipleCount
  if (!ok) failed = true
  console.log(
    `  ${target.domainId}: 需单选 ${target.singleCount}/多选 ${target.multipleCount}，现有 ${available}/${multipleAvailable} ${ok ? 'OK' : '不足'}`
  )
}

if (failed) {
  console.error('内容校验未通过')
  process.exit(1)
}

console.log('内容校验通过')
