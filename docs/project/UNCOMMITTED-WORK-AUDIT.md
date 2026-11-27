# 未提交工作（Pilot / Anthropic 升级）架构审计

> 状态：已实施。Pilot/Anthropic 工作已提交到 `main`（`a1729d7`），架构治理分支已合并（`70de067`），下列 U1-U6 均已闭环并验证。

## 范围

- 30 天 Enterprise AI Pilot：`src/domain/pilot/`、`src/content/pilot/`、`src/storage/repositories/pilot.ts`、`src/types/pilot.ts`、`docs/.vitepress/theme/components/PilotPage.vue`。
- Anthropic 课程融合：`docs/course/05-anthropic/`、`docs/course/anthropic/`、`docs/course/integration/`、`src/content/questions/anthropic-core.json`、`src/content/curriculum.json`。
- 相关增量改动：`src/types/index.ts`、`src/domain/exam/exam-generator.ts`、`scripts/validate-content.ts`、`src/storage/backup.ts`、`src/storage/database.ts`。

## 总体结论

Pilot 领域模块结构清晰：`engine.ts` 是纯函数、`content/pilot` 是数据事实、`pilotRepo` 是唯一持久化入口，`PilotPage.vue` 也通过 `@/storage` 桶访问，分层基本正确。需要治理的是以下局部并行实现与单一事实来源偏离。

## 发现与建议

| ID | 位置 | 问题 | 建议 |
| --- | --- | --- | --- |
| U1 | `PilotPage.vue` `scorePreview` | 重新实现 `computePilotReport` 的维度评分公式 | 已实施：导出 `dimensionScore`，两处共用 |
| U2 | `PilotPage.vue` `riskLabel` | 手写 8 项风险标签映射，与 `scenario.riskConsequences` 重复 | 已实施：`riskLabels` 成为唯一来源，修复报告风险前缀重复 |
| U3 | `src/domain/pilot/engine.ts` | 内联 `new Date().toISOString()` | 已实施：改用 `nowIso()` |
| U4 | `scripts/validate-content.ts` | 课程元数据校验内联在脚本中，另有未使用的 `domainCounts` | 已实施：提取 `validateCurriculum` 到领域模块 |
| U5 | `exam-generator.ts` 与 `validate-content.ts` | `examEligible !== false` 规则分散在组卷与覆盖两处 | 已实施：统一 `isExamEligible` 谓词 |
| U6 | `src/storage/backup.ts` | `exportedAt` 内联时间戳，表清单重复 | 已实施：`nowIso` + `backupTables` + 版本号单一来源 |

## 迁移顺序（提交后执行）

1. ✅ 合并治理分支，逐项对账冲突（`70de067`）。
2. ✅ 实施 U1、U2 领域提取。
3. ✅ 实施 U3、U6 时间戳与备份归一。
4. ✅ 实施 U4、U5 校验与谓词提取。
5. ✅ 门禁全绿（见 `ARCHITECTURE-GOVERNANCE.md` 验证基线）。

