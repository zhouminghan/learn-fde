# 未提交工作（Pilot / Anthropic 升级）架构审计

> 本文件基于主工作区 `main` 的未提交改动做只读审计，不改动用户文件。待这些内容提交后，下列项进入治理任务池实施。

## 范围

- 30 天 Enterprise AI Pilot：`src/domain/pilot/`、`src/content/pilot/`、`src/storage/repositories/pilot.ts`、`src/types/pilot.ts`、`docs/.vitepress/theme/components/PilotPage.vue`。
- Anthropic 课程融合：`docs/course/05-anthropic/`、`docs/course/anthropic/`、`docs/course/integration/`、`src/content/questions/anthropic-core.json`、`src/content/curriculum.json`。
- 相关增量改动：`src/types/index.ts`、`src/domain/exam/exam-generator.ts`、`scripts/validate-content.ts`、`src/storage/backup.ts`、`src/storage/database.ts`。

## 总体结论

Pilot 领域模块结构清晰：`engine.ts` 是纯函数、`content/pilot` 是数据事实、`pilotRepo` 是唯一持久化入口，`PilotPage.vue` 也通过 `@/storage` 桶访问，分层基本正确。需要治理的是以下局部并行实现与单一事实来源偏离。

## 发现与建议

| ID | 位置 | 问题 | 建议 |
| --- | --- | --- | --- |
| U1 | `PilotPage.vue` `scorePreview` | 重新实现 `computePilotReport` 的维度评分公式 | 从 `pilot/engine.ts` 导出 `dimensionScore(scenario, state, id)`，两处共用 |
| U2 | `PilotPage.vue` `riskLabel` | 手写 8 项风险标签映射，与 `scenario.riskConsequences` 重复 | 将风险标签作为内容或领域唯一来源，UI 只调用一个 `riskLabel(id)` |
| U3 | `src/domain/pilot/engine.ts` | 内联 `new Date().toISOString()` | 改用 `nowIso()`（本分支已将其设为唯一时间戳实现） |
| U4 | `scripts/validate-content.ts` | 课程元数据校验内联在脚本中，另有未使用的 `domainCounts` | 提取 `validateCurriculum` 到领域模块并删除死代码（本分支已对题量覆盖做过同类提取） |
| U5 | `exam-generator.ts` 与 `validate-content.ts` | `examEligible !== false` 规则分散在组卷与覆盖两处 | 在考试领域统一「可进入考试」谓词，组卷与覆盖共用 |
| U6 | `src/storage/backup.ts` | `exportedAt` 内联时间戳，表清单重复 | 合并时采用本分支的 `nowIso` + `backupTables` + 版本号单一来源 |

## 迁移顺序（提交后执行）

1. 先合并本分支已完成的归一（考试谓词、`nowIso`、备份表清单、课程访问器、题量覆盖），逐项对账上述冲突。
2. 实施 U1、U2 的领域提取，并补 `pilot-engine.test.ts`。
3. 实施 U3、U6 的时间戳归一。
4. 实施 U4、U5 的校验/谓词提取。
5. 运行 `architecture:check`、`typecheck`、`test`、`content:validate`、`docs:build`、`test:e2e`。

