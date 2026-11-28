import type { Difficulty, SourceType } from '@/types'

export function difficultyLabel(difficulty: Difficulty): string {
  return difficulty === 'easy' ? '简单' : difficulty === 'medium' ? '中等' : '困难'
}

export function sourceLabel(source: SourceType): string {
  return source === 'original'
    ? '原创练习'
    : source === 'official_doc'
      ? '官方公开资料'
      : source === 'simulation'
        ? '模拟情景'
        : '基于官方知识点'
}
