import type { PilotRunState } from '@/types/pilot'
import { getDatabase } from '../database'

export async function getPilotRun(scenarioId: string): Promise<PilotRunState | undefined> {
  return getDatabase().pilotRuns.get(scenarioId)
}

export async function savePilotRun(run: PilotRunState): Promise<void> {
  // Vue ref 深层响应式会给嵌套对象包 Proxy，IndexedDB 无法结构化克隆，
  // 统一序列化为纯 JSON 再写入。
  const plain = JSON.parse(JSON.stringify(run)) as PilotRunState
  await getDatabase().pilotRuns.put(plain)
}

export async function resetPilotRun(scenarioId: string): Promise<void> {
  await getDatabase().pilotRuns.delete(scenarioId)
}
