# FDE 课程体系融合与实战能力升级 - 任务状态

本文件用于记录本次体系升级的任务状态、产物与审查轮次，中断后以真实环境为准对账。

## 目标（Goal）

将现有腾讯云 ADP FDE 学习体系与 Anthropic 官方 FDE 课程中的通用知识融合，形成一套中文、体系化、可练习、可评估、可实战的 FDE 学习平台。核心成果包括：Anthropic 11 门课程调研与映射、课程去重与融合、30 天 Enterprise AI Pilot Lab、题库与评估升级、UI 回归与完整质量验收。

## 任务清单与状态

| Task | 目标 | 状态 | 产物 |
| --- | --- | --- | --- |
| T0 | 官方课程调研 | COMPLETED | docs/course/anthropic/ |
| T1 | 现有体系盘点与知识映射 | COMPLETED | docs/course/integration/ |
| T2 | 课程融合与中文化 | COMPLETED | docs/course/05-anthropic/、curriculum.json |
| T3 | 30 天 Enterprise AI Pilot Lab | COMPLETED | src/domain/pilot/、src/content/pilot/、docs/pilot/ |
| T4 | 题库与评估升级 | COMPLETED | src/content/questions/anthropic-core.json |
| T5 | 学习体验与 UI 优化 | COMPLETED | CoursePage.vue（目标/前置/关联）、PilotPage.vue、config.mts |
| T6 | 数据治理 | COMPLETED | src/types/index.ts、exam-validator.ts、docs/design/DATA-GOVERNANCE.md |
| T7 | 完整测试与独立 Review | COMPLETED | docs/project/FDE-UPGRADE-DELIVERY.md、docs/project/FDE-UPGRADE-REVIEW.md |

## 关键边界

- 只改本地工作区，不 Push、不合并 PR、不部署。
- 保留全部现有课程 ID、路由、题目 ID、IndexedDB 表结构。
- 新增数据结构仅做增量扩展，不破坏历史快照。
