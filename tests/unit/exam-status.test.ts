import { describe, expect, it } from 'vitest'
import { isCompletedExamAttempt } from '@/domain/exam/exam-status'

describe('isCompletedExamAttempt', () => {
  it('将已提交与超时视为完成', () => {
    expect(isCompletedExamAttempt({ status: 'submitted' })).toBe(true)
    expect(isCompletedExamAttempt({ status: 'timeout' })).toBe(true)
  })

  it('将进行中视为未完成', () => {
    expect(isCompletedExamAttempt({ status: 'in_progress' })).toBe(false)
  })
})
