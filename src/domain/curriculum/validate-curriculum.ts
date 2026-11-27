import type { Curriculum } from '@/types'

/**
 * 课程元数据校验：稳定唯一 ID、唯一路由、模块/知识域/课程引用完整性。
 */
export function validateCurriculum(curriculum: Curriculum): string[] {
  const errors: string[] = []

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

    if (!moduleIds.has(lesson.moduleId))
      errors.push(`${lesson.id}: moduleId 不存在（${lesson.moduleId}）`)

    for (const domainId of lesson.domainIds) {
      if (!domainIds.has(domainId))
        errors.push(`${lesson.id}: domainId 不存在（${domainId}）`)
    }

    for (const refId of [
      ...(lesson.prerequisites ?? []),
      ...(lesson.relatedLessonIds ?? [])
    ]) {
      if (!lessonIds.has(refId))
        errors.push(`${lesson.id}: 引用了不存在的课程（${refId}）`)
    }

    if (lesson.sourceType === 'anthropic' && !lesson.sourceAccess) {
      errors.push(`${lesson.id}: Anthropic 课程需标注 sourceAccess`)
    }
  }

  return errors
}
