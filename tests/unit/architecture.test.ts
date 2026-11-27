import { describe, expect, it } from 'vitest'
import { checkArchitecture } from '../../scripts/check-architecture'

describe('checkArchitecture', () => {
  it('允许 UI 层通过 @/storage 桶访问', () => {
    const violations = checkArchitecture([
      {
        relPath: 'docs/.vitepress/theme/components/Page.vue',
        source: `<script setup lang="ts">\nimport { examRepo } from '@/storage'\n</script>`
      }
    ])
    expect(violations).toEqual([])
  })

  it('拒绝 UI 层直接导入 Dexie', () => {
    const violations = checkArchitecture([
      {
        relPath: 'docs/.vitepress/theme/components/Page.vue',
        source: `<script setup lang="ts">\nimport Dexie from 'dexie'\n</script>`
      }
    ])
    expect(violations.some((v) => v.includes('ui-no-direct-db'))).toBe(true)
  })

  it('拒绝领域层依赖存储层', () => {
    const violations = checkArchitecture([
      {
        relPath: 'src/domain/exam/exam-scoring.ts',
        source: `import { getDatabase } from '@/storage/database'`
      }
    ])
    expect(violations.some((v) => v.includes('domain-no-storage'))).toBe(true)
  })

  it('允许领域层依赖类型契约', () => {
    const violations = checkArchitecture([
      {
        relPath: 'src/domain/exam/exam-scoring.ts',
        source: `import type { ExamBlueprint } from '@/types'`
      }
    ])
    expect(violations).toEqual([])
  })
})
