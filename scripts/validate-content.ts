import { curriculum, examBlueprint, loadAllQuestions } from '../src/content'
import { validateCurriculum } from '../src/domain/curriculum/validate-curriculum'
import { isExamEligible } from '../src/domain/exam/exam-status'
import {
  questionCoverage,
  validateBlueprint,
  validateQuestionBank
} from '../src/domain/exam/exam-validator'

const questions = loadAllQuestions()
const errors = validateQuestionBank(questions)
const curriculumErrors = validateCurriculum(curriculum)
const blueprintErrors = validateBlueprint(examBlueprint)

const published = questions.filter(isExamEligible)
const typeCounts = { single: 0, multiple: 0 }
for (const q of published) {
  typeCounts[q.type] += 1
}

let failed = false

if (errors.length > 0) {
  failed = true
  console.error('题目校验失败：')
  for (const error of errors.slice(0, 100)) console.error(`  - ${error}`)
}

if (curriculumErrors.length > 0) {
  failed = true
  console.error('课程校验失败：')
  for (const error of curriculumErrors) console.error(`  - ${error}`)
}

if (blueprintErrors.length > 0) {
  failed = true
  console.error('考试蓝图校验失败：')
  for (const error of blueprintErrors) console.error(`  - ${error}`)
}

console.log(`已发布题目：${published.length} 道（单选 ${typeCounts.single}，多选 ${typeCounts.multiple}）`)
for (const coverage of questionCoverage(questions, examBlueprint)) {
  const ok =
    coverage.singleAvailable >= coverage.singleRequired &&
    coverage.multipleAvailable >= coverage.multipleRequired
  if (!ok) failed = true
  console.log(
    `  ${coverage.domainId}: 需单选 ${coverage.singleRequired}/多选 ${coverage.multipleRequired}，现有 ${coverage.singleAvailable}/${coverage.multipleAvailable} ${ok ? 'OK' : '不足'}`
  )
}

if (failed) {
  console.error('内容校验未通过')
  process.exit(1)
}

console.log('内容校验通过')
