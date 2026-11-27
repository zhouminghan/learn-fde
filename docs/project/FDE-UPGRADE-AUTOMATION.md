# 自动化测试报告

| 命令 | 范围 | 结果 |
| --- | --- | --- |
| npm run typecheck | TypeScript 类型检查 | 通过 |
| npm run test | 单元测试 55 例 | 55/55 通过 |
| npm run content:validate | 题目结构 + 蓝图 + 课程引用校验 | 通过 |
| npm run content:check-duplicates | 题目重复检查 | 0 对重复 |
| npm run docs:build | 生产构建 | 通过 |
| npm run test:e2e | Playwright 端到端（chromium + mobile） | 132/132 通过 |
| npm run test:visual | Playwright 截图视觉验收 | 46/46 通过 |

新增测试：pilot-engine 8 例、pilot.spec 2 例、backup pilotRuns 1 例、exam 组卷边界验证。
