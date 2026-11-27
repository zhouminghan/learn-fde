# ADR-0005：考试生命周期谓词

- 状态：Accepted
- 日期：2026-11-28

## 上下文

「考试是否已结束」这一语义此前以两种形式散落：`status !== 'in_progress'` 与 `status === 'submitted' || status === 'timeout'`，分布在领域分析与多个页面组件中，`HomePage.vue` 还各自手写了 `continueLesson` 与 `weakestDomains` 的并行实现。

备选方案：

1. 在 `src/domain/exam/exam-status.ts` 建立唯一谓词 `isCompletedExamAttempt`，领域与 UI 共用；存储层保持边界内查询谓词，不反向依赖领域。
2. 仅删除页面并行实现，不建立谓词。
3. 保持现状。

## 决策

采用方案 1：谓词作为考试生命周期的唯一事实来源，UI 与领域层共用；`storage` 层因分层约束不导入领域谓词，其「排除进行中」的查询谓词保留在边界内并记录。

## 后果

- 正向：结束态判定只有一处，首页不再重复实现进度与薄弱域统计。
- 负向：存储层仍有一处等价的查询谓词（边界语义，不视为业务规则重复）。
- 迁移：`analytics.ts`、`HomePage.vue`、`RecordsPage.vue` 改为复用谓词与领域函数。

