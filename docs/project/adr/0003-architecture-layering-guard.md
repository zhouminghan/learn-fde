# ADR-0003：架构分层防回归校验

- 状态：Accepted
- 日期：2026-11-27

## 上下文

代码库的分层规则（UI 经 Repository 访问 IndexedDB、领域层不依赖存储、内容层不依赖业务/存储、存储层不依赖业务、工具层不依赖上层）此前只存在于 `AGENTS.md` 文档中，没有机器可执行约束，未来开发可能重新引入跨层访问。

备选方案：

1. 新增 `scripts/check-architecture.ts`，用现有 `typescript` 编译器的 AST 收集导入并核对分层规则，纳入 `verify`。
2. 引入 ESLint + 第三方边界插件。
3. 仅保留文档约定，不做自动检查。

## 决策

采用方案 1：不引入新依赖，复用仓库已有的 TypeScript 编译器解析 `.ts/.mts/.vue`（`.vue` 提取 `<script>` 块），对 `src/` 与 `docs/.vitepress/` 的静态与动态导入做分层规则匹配与循环依赖检测，违规即退出码 1，并作为 `verify` 的第一道门禁。

校验逻辑拆为纯函数 `checkArchitecture`（`scripts/check-architecture.ts`）与 CLI 包装 `run-architecture-check.ts`，并配契约测试 `tests/unit/architecture.test.ts`。契约测试曾暴露 `@/` 别名解析缺少 `src/` 前缀的真实缺陷，已修复。

## 后果

- 正向：分层规则从文档约定变为可执行约束，CI 可拦截跨层回归。
- 负向：新增一个维护中的脚本；规则为前缀匹配，必要时需扩展。
- 迁移：无。

