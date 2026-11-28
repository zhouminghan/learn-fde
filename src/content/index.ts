import type { ExamBlueprint, Question } from '@/types'
import blueprintJson from './exam-blueprint.json'
import aiAgentBasics from './questions/ai-agent-basics.json'
import adpCapabilities from './questions/adp-capabilities.json'
import agentDevelopment from './questions/agent-development.json'
import evaluationOptimization from './questions/evaluation-optimization.json'
import supplementary from './questions/supplementary.json'
import anthropicCore from './questions/anthropic-core.json'

export { curriculum, lessonById, domainById, domainShortTitle, domainTitle } from './curriculum'
export const examBlueprint = blueprintJson as unknown as ExamBlueprint

export const questionFiles = {
  'ai-agent-basics': aiAgentBasics,
  'adp-capabilities': adpCapabilities,
  'agent-development': agentDevelopment,
  'evaluation-optimization': evaluationOptimization,
  supplementary,
  'anthropic-core': anthropicCore
} as const

export function loadAllQuestions(): Question[] {
  return [
    ...(aiAgentBasics as unknown as Question[]),
    ...(adpCapabilities as unknown as Question[]),
    ...(agentDevelopment as unknown as Question[]),
    ...(evaluationOptimization as unknown as Question[]),
    ...(supplementary as unknown as Question[]),
    ...(anthropicCore as unknown as Question[])
  ]
}

export function loadPublishedQuestions(): Question[] {
  return loadAllQuestions().filter((q) => q.status === 'published')
}
