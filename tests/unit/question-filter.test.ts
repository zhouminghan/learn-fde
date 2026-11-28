import { describe, expect, it } from 'vitest'
import type { Question } from '@/types'
import { filterQuestions } from '@/domain/questions/filter'

function question(id: string, overrides: Partial<Question> = {}): Question {
  return {
    id,
    domainId: 'D1',
    lessonIds: ['1.1'],
    type: 'single',
    difficulty: 'easy',
    stem: `题干 ${id}`,
    options: [{ id: 'A', text: '选项A' }],
    answerIds: ['A'],
    explanation: '解析',
    tags: ['标签'],
    sourceType: 'original',
    sourceUrls: ['https://example.com'],
    status: 'published',
    createdAt: '2026-11-10',
    updatedAt: '2026-11-10',
    ...overrides
  }
}

const pool = [
  question('q1', { domainId: 'D1', type: 'single', difficulty: 'easy', lessonIds: ['1.1'] }),
  question('q2', { domainId: 'D2', type: 'multiple', difficulty: 'hard', lessonIds: ['2.1'], answerIds: ['A'] }),
  question('q3', { domainId: 'D1', type: 'single', difficulty: 'hard', lessonIds: ['1.2'], stem: '包含关键词特例' })
]

describe('filterQuestions', () => {
  it('按知识域、题型与难度过滤', () => {
    expect(filterQuestions(pool, { domainId: 'D1', type: 'single', difficulty: 'hard' }).map((q) => q.id)).toEqual(['q3'])
  })

  it('按章节过滤', () => {
    expect(filterQuestions(pool, { lessonId: '2.1' }).map((q) => q.id)).toEqual(['q2'])
  })

  it('按关键词跨题干检索', () => {
    expect(filterQuestions(pool, { keyword: '关键词' }).map((q) => q.id)).toEqual(['q3'])
  })

  it('空过滤条件返回全部', () => {
    expect(filterQuestions(pool, {})).toHaveLength(3)
  })
})
