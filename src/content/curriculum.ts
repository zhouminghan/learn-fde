import type { Curriculum } from '../types'
import curriculumJson from './curriculum.json'

export const curriculum = curriculumJson as unknown as Curriculum

export function lessonById(id: string) {
  return curriculum.lessons.find((l) => l.id === id)
}

export function domainById(id: string) {
  return curriculum.domains.find((d) => d.id === id)
}

