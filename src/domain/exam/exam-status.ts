import type { ExamStatus } from '@/types'

/**
 * 判定考试实例是否已结束（已提交或超时）。该谓词是考试生命周期的唯一事实来源。
 */
export function isCompletedExamAttempt(attempt: { status: ExamStatus }): boolean {
  return attempt.status !== 'in_progress'
}

