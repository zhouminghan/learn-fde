import { describe, expect, it } from 'vitest'
import type { CourseProgress, LessonMeta } from '@/types'
import { continueLesson, nextLesson } from '@/domain/progress/progress'

function lesson(id: string, order: number): LessonMeta {
  return {
    id,
    title: id,
    moduleId: 'm',
    order,
    path: `/course/${id}`,
    domainIds: ['D1'],
    estimatedMinutes: 10,
    sourceType: 'official',
    sourceUrls: ['https://example.com'],
    lastVerifiedAt: '2026-11-10',
    status: 'published',
    summary: ''
  }
}

describe('nextLesson', () => {
  it('按顺序返回第一个未完成章节', () => {
    const lessons = [lesson('2', 2), lesson('1', 1), lesson('3', 3)]
    const progress: CourseProgress[] = [
      { lessonId: '1', status: 'completed', lastVisitedAt: '', readSeconds: 0 }
    ]
    expect(nextLesson(lessons, progress)?.id).toBe('2')
  })

  it('全部完成时返回 null', () => {
    const lessons = [lesson('1', 1)]
    const progress: CourseProgress[] = [
      { lessonId: '1', status: 'completed', lastVisitedAt: '', readSeconds: 0 }
    ]
    expect(nextLesson(lessons, progress)).toBeNull()
  })
})

describe('continueLesson', () => {
  it('优先返回最近访问的进行中章节', () => {
    const lessons = [lesson('1', 1), lesson('2', 2)]
    const progress: CourseProgress[] = [
      { lessonId: '1', status: 'in_progress', lastVisitedAt: '2026-11-10T00:00:00Z', readSeconds: 0 },
      { lessonId: '2', status: 'in_progress', lastVisitedAt: '2026-11-11T00:00:00Z', readSeconds: 0 }
    ]
    expect(continueLesson(lessons, progress)?.id).toBe('2')
  })

  it('无进行中章节时回退到下一个未完成章节', () => {
    const lessons = [lesson('1', 1), lesson('2', 2)]
    const progress: CourseProgress[] = [
      { lessonId: '1', status: 'completed', lastVisitedAt: '', readSeconds: 0 }
    ]
    expect(continueLesson(lessons, progress)?.id).toBe('2')
  })
})
