# ADR-0001：判分逻辑唯一实现

- 状态：Accepted
- 日期：2026-11-27

## 上下文

`src/domain/exam/exam-scoring.ts` 中，「答案正确性」的排序比较逻辑在 `isAnswerCorrect` 与 `scoreQuestion` 重复出现；「逐题计分与聚合」在 `scoreExam` 与 `computeDomainStats` 各自实现一遍。同一语义存在两套实现，违反单一标准实现原则。

备选方案：

1. 提取私有 `normalizeIds` / `isCorrect` / `scoreFor` 辅助函数，公开 API 保持不变。
2. 合并 `scoreExam` 与 `computeDomainStats` 为一次遍历直接返回两份结果。
3. 保持现状，仅加注释。

## 决策

采用方案 1：提取唯一实现，公开 API（`scoreQuestion`、`isAnswerCorrect`、`scoreExam`、`computeDomainStats`、`roundScore`）保持稳定，调用方与测试无需迁移。`scoreExam` 与 `computeDomainStats` 共用同一个逐题 `evaluate` 辅助函数，避免两处各自重算。

## 后果

- 正向：判分口径只有一处事实来源，修改口径只需改一个位置。
- 负向：新增一个内部辅助函数，模块行数略增。
- 迁移：无，公开 API 不变。

