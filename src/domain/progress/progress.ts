import type { CourseProgress, LessonMeta } from '@/types'

function orderedLessons(lessons: LessonMeta[]): LessonMeta[] {
  return [...lessons].sort((a, b) => a.order - b.order)
}

function progressByLesson(progress: CourseProgress[]): Map<string, CourseProgress> {
  return new Map(progress.map((p) => [p.lessonId, p]))
}

export function nextLesson(
  lessons: LessonMeta[],
  progress: CourseProgress[]
): LessonMeta | null {
  const progressMap = progressByLesson(progress)
  const ordered = orderedLessons(lessons)
  const firstNotCompleted = ordered.find((l) => progressMap.get(l.id)?.status !== 'completed')
  return firstNotCompleted ?? null
}

export function continueLesson(
  lessons: LessonMeta[],
  progress: CourseProgress[]
): LessonMeta | null {
  const progressMap = progressByLesson(progress)
  const ordered = orderedLessons(lessons)
  const inProgress = ordered
    .filter((l) => progressMap.get(l.id)?.status === 'in_progress')
    .sort((a, b) =>
      (progressMap.get(b.id)?.lastVisitedAt ?? '').localeCompare(
        progressMap.get(a.id)?.lastVisitedAt ?? ''
      )
    )
  return inProgress[0] ?? nextLesson(lessons, progress)
}
