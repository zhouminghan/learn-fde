# ADR-0006：题量覆盖校验归属领域模块

- 状态：Accepted
- 日期：2026-11-28

## 上下文

「题库是否满足考试蓝图各知识域的题量要求」这一业务规则内联在 `scripts/validate-content.ts` 中，无法被单元测试直接覆盖，也不便于其他调用方复用；脚本同时保留了未使用的 `domainCounts` 死代码。

备选方案：

1. 将覆盖计算提取为 `src/domain/exam/exam-validator.ts` 的 `questionCoverage` 与 `isCoverageSufficient`，脚本仅负责格式化输出与退出码。
2. 保持内联。

## 决策

采用方案 1：覆盖计算是考试领域规则，与蓝图校验同层；脚本变为薄 CLI 入口，并顺带删除死代码。

## 后果

- 正向：覆盖规则可单测、单一事实来源。
- 负向：领域模块新增两个导出。
- 迁移：`scripts/validate-content.ts` 改为调用 `questionCoverage`。

