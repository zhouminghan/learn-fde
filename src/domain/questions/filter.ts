import type { Difficulty, Question, QuestionType } from '@/types'

export interface QuestionFilters {
  domainId?: string
  lessonId?: string
  type?: QuestionType | ''
  difficulty?: Difficulty | ''
  keyword?: string
}

export function filterQuestions(
  questions: Question[],
  filters: QuestionFilters
): Question[] {
  const keyword = filters.keyword?.trim().toLowerCase() ?? ''
  return questions.filter((q) => {
    if (filters.domainId && q.domainId !== filters.domainId) return false
    if (filters.lessonId && !q.lessonIds.includes(filters.lessonId)) return false
    if (filters.type && q.type !== filters.type) return false
    if (filters.difficulty && q.difficulty !== filters.difficulty) return false
    if (!keyword) return true
    const haystack = [
      q.stem,
      ...q.options.map((o) => o.text),
      q.explanation,
      ...q.tags
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(keyword)
  })
}
