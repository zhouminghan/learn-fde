# 架构降熵与规范化治理

> 本文件是架构治理任务的主进度记录。中断后以真实 Git 环境、文件改动与测试产物为准对账。

## 1. 目标与边界

把代码库收敛为「单一事实来源、唯一标准实现、深模块、高内聚低耦合、变更局部化、删除优先、可执行架构」的工程系统。

- 执行分支：`main`（治理分支 `codex/architecture-governance` 已合并）。
- 范围：`src/`、`docs/.vitepress/`、`scripts/`、`tests/`。
- 不可破坏：现有功能、IndexedDB 数据结构与历史备份格式、课程 ID/路由、题目 ID、对外契约。
- 数据保护：页面层不得直接访问 IndexedDB；判分/组卷/统计/校验等规则必须位于独立模块并有测试。

### 基线说明

Pilot/Anthropic 工作已提交到 `main`（`a1729d7`），治理分支已合并（`70de067`），冲突按「保留 Pilot 增量 + 采纳治理归一」解决。未提交工作的审计与迁移计划见 [UNCOMMITTED-WORK-AUDIT.md](./UNCOMMITTED-WORK-AUDIT.md)，其中 U1-U6 已全部闭环。

## 2. 架构地图（HEAD 基线）

### 2.1 分层与职责

| 层 | 目录 | 权威职责 |
| --- | --- | --- |
| 类型与数据契约 | `src/types/` | 所有跨层数据结构、枚举、契约的唯一来源 |
| 静态内容 | `src/content/` | 课程、蓝图、题库、实验室、Pilot 场景的内容事实来源 |
| 领域逻辑 | `src/domain/` | 组卷、判分、统计、进度、实验执行的纯业务规则 |
| 数据访问 | `src/storage/` | Dexie 数据库、Repository、设置、备份/导入 |
| 通用工具 | `src/utils/` | ID 与时间戳等无业务语义的基础设施 |
| UI/框架层 | `docs/.vitepress/` | VitePress 配置、主题、页面组件 |
| 校验脚本 | `scripts/` | 内容校验、去重检查的命令行入口 |
| 测试 | `tests/` | 单元、E2E、视觉验收 |

### 2.2 依赖方向

```text
docs/.vitepress（UI/框架）
  ├─> src/content（静态内容，只读）
  ├─> src/domain（业务规则）
  ├─> src/storage（持久化，经 Repository）
  └─> src/utils
scripts
  ├─> src/content
  └─> src/domain
src/storage ──> src/types
src/domain  ──> src/types
src/content ──> src/types
```

已核对：UI 组件均通过 `@/content`、`@/domain`、`@/storage` 桶访问，无直接 Dexie/IndexedDB 引用；未发现核心模块间循环依赖。

### 2.3 状态所有权

| 状态 | 权威所有者 | 备注 |
| --- | --- | --- |
| 课程进度/练习/考试/错题/收藏/笔记/设置/Pilot | `src/storage/repositories/*`（IndexedDB，8 张表） | 页面层仅调用 Repository |
| 主题偏好 | `src/storage/settings.ts`（IndexedDB，可备份）+ `theme-preference.ts`（localStorage，启动防闪烁） | 见 D6 |
| 学习数据备份 | `src/storage/backup.ts` | `learn-fde-backup` v1 |

## 3. 技术方案清单

| 关注点 | 选择 |
| --- | --- |
| 框架 | Vue 3 + VitePress 1.6 |
| 语言 | TypeScript 5 strict |
| 本地存储 | Dexie 4（IndexedDB） |
| 图表 | Mermaid 11 + `vitepress-plugin-mermaid` |
| 图标 | @lucide/vue |
| 单元测试 | Vitest 2 |
| 端到端/视觉 | Playwright 1.49 |
| 类型检查 | vue-tsc --noEmit |

## 4. 重复实现清单

| ID | 位置 | 问题 | 处置 |
| --- | --- | --- | --- |
| D1 | `src/domain/exam/exam-scoring.ts` | 答案正确性排序比较与逐题计分各重复两处 | DONE（G2） |
| D3 | `src/storage/backup.ts` | 7 张表清单在读取/导入/清空三处重复 | DONE（G4） |
| D4 | 多个仓库 | `new Date().toISOString()` 与 `nowIso()` 并存 | DONE（G5，仅干净文件） |
| D5 | `src/storage/backup.ts` | `APP_VERSION = '0.1.0'` 与 `package.json` 重复 | DONE（G4） |
| D6 | 主题偏好 | localStorage 与 IndexedDB 双写（有意设计） | 记录，保留 |
| D7 | `src/domain/lab/engine.ts` | 局部 `nextIndex` 遮蔽模块函数 `nextIndex` | DONE（G6） |
| D8 | `src/content/index.ts` | JSON 导入使用 `as unknown as` 强转 | 记录，低优先级 |
| D9 | `docs/.vitepress/config.mts` | 重新导入 `curriculum.json` 并强转 | DONE（G8） |
| D10 | `src/domain/analytics/analytics.ts` | 考试知识域统计累加逻辑在多处重复 | DONE（G9） |
| D11 | `HomePage.vue` | 手写 `continueLesson` 与 `weakestDomains` 的并行实现 | DONE（G11） |
| D12 | `HomePage.vue` / `RecordsPage.vue` | 练习总量 `reduce` 与 `practiceStats` 重复 | DONE（G12） |
| D13 | `scripts/validate-content.ts` | 题量覆盖校验内联在 CLI 脚本中 | DONE（G13） |
| D14 | 多个页面组件 | 难度/来源/知识域/课程状态标签重复定义 | DONE（G14） |
| D15 | `PracticePage.vue` / `QuestionsPage.vue` | 题库筛选逻辑重复 | DONE（G15） |
| D16 | `QuestionView.vue` / `QuestionsPage.vue` | 题目分值查找重复 | DONE（G16） |

## 5. 规范偏离清单

| ID | 偏离 | 建议 |
| --- | --- | --- |
| V1 | 缺少分层/依赖方向的自动化约束 | DONE（G7，`scripts/check-architecture.ts` 含分层与循环检测，纳入 verify） |
| V2 | `config.mts` 因配置加载限制使用相对路径与 JSON 强转 | DONE（G8，共享 `src/content/curriculum.ts`） |

## 6. 任务池

| Task | 目标 | 状态 | 验收 |
| --- | --- | --- | --- |
| G1 | 建立治理主记录与 ADR 约定 | COMPLETED | `ARCHITECTURE-GOVERNANCE.md` + `adr/` |
| G2 | 判分逻辑归一为唯一实现（D1） | COMPLETED | 单测 + typecheck |
| G6 | 实验引擎局部变量命名清理（D7） | COMPLETED | 单测 + typecheck |
| G5 | 时间戳生成归一，仅干净仓库（D4） | COMPLETED | 单测 + typecheck |
| G9 | 分析统计累加逻辑归一（D10） | COMPLETED | 单测 + typecheck |
| G7 | 架构分层防回归脚本（V1） | COMPLETED | `architecture:check` + typecheck |
| G4 | 备份表清单统一与版本号单一来源（D3/D5） | COMPLETED | 单测 + typecheck + docs:build |
| G8 | 配置与内容共享课程访问器（D9） | COMPLETED | typecheck + docs:build |
| G11 | 考试生命周期谓词归一并消除首页并行实现（D11） | COMPLETED | 56 单测 + typecheck + docs:build |
| G12 | 练习统计复用领域实现（D12） | COMPLETED | typecheck + docs:build |
| G13 | 题量覆盖校验提取到领域模块（D13） | COMPLETED | 58 单测 + content:validate + docs:build |
| G14 | UI 标签单一来源归一（D14） | COMPLETED | typecheck + docs:build |
| G15 | 题库筛选逻辑单一来源（D15） | COMPLETED | 77 单测 + typecheck |
| G16 | 题目分值单一来源（D16） | COMPLETED | typecheck + 77 单测 |

## 7. 执行记录

| 提交 | 内容 | 验证 |
| --- | --- | --- |
| `f05209a` | 建立治理主记录与 ADR 约定 | 无代码改动 |
| `8d5dded` | 判分逻辑归一为唯一实现 | typecheck 0 + 46 单测通过 |
| `a34dc8e` | 修正治理基线到 HEAD 并调整任务池 | 无代码改动 |
| `74e3275` | 实验引擎局部变量消除遮蔽 | typecheck 0 + 46 单测通过 |
| `a8a73c1` | 时间戳生成归一为 nowIso | typecheck 0 + 46 单测通过 |
| `92c9c30` | 分析统计累加逻辑归一 | typecheck 0 + 46 单测通过 |
| `c4efbec` | 增加架构分层防回归校验 | `architecture:check` 通过（48 文件）+ typecheck 0 + docs:build 0 |
| `68f635f` | 更新治理进度与执行记录 | 无代码改动 |
| `9f3ef7b` | 进度模块归一并补充测试 | typecheck 0 + 50 单测通过 |
| `0029241` | verify 纳入重复题检测 | `content:check-duplicates` 0 对重复 |
| `685ee84` | 架构校验脚本可测试化并补充契约测试 | `architecture:check` 通过 + 54 单测通过 |
| `b276a47` | 备份模块统一表清单并单一来源版本号 | typecheck 0 + 54 单测通过 + docs:build 0 |
| `ab0dd59` | 课程数据访问器单一来源 | typecheck 0 + docs:build 0 + architecture:check 通过（49 文件） |
| `73af57e` | 考试生命周期谓词归一并消除首页并行实现 | 56 单测通过 + docs:build 0 + architecture:check 通过（50 文件） |
| `d4eb98b` | 练习统计复用领域实现 | typecheck 0 + docs:build 0 |
| `3aa30de` | 题量覆盖校验提取到领域模块 | 58 单测通过 + content:validate 0 + docs:build 0 |
| `796ef2c` | 删除无调用方的死代码导出 | typecheck 0 + 58 单测通过 + docs:build 0 |
| `1b72d66` | 架构校验增加循环依赖检测 | `architecture:check` 通过 + 60 单测通过 |
| `06217fa` | 架构校验覆盖动态导入 | `architecture:check` 通过 + 64 单测通过 |
| `70de067` | 合并治理分支并解决冲突（U4/U5/U6） | typecheck 0 + 73 单测通过 + build 0 |
| `5aae7ea` | Pilot 评分、风险标签与时间戳归一（U1/U2/U3） | typecheck 0 + 73 单测通过 + pilot e2e 2 passed |
| `c5fd0d5` | UI 标签单一来源归一（D14） | typecheck 0 + docs:build 0 |
| `a4a648d` | 题库筛选逻辑单一来源（D15） | 77 单测通过 + typecheck 0 |
| `6f0f47e` | 题目分值单一来源（D16） | 77 单测通过 + typecheck 0 |

## 8. 验收标准映射

| 验收标准 | 证据位置 |
| --- | --- |
| 每种核心业务概念有唯一权威实现 | 第 4 节重复清单逐项闭环 |
| 每个核心模块职责清晰、接口公开 | 第 2 节架构地图 |
| 无未经说明的多套实现 | 第 4 节（D6 为有意双写） |
| 无未经批准的循环依赖 | 第 2.2 节 + G7 约束 |
| 业务逻辑与 UI/存储/框架解耦 | 第 2 节分层 |
| 新增功能可在明确边界内完成 | 第 2 节 |
| 关键规范有自动化防回归 | Task G7 |
| 功能/数据/契约得到保留 | 每批 `typecheck` + 单测 + `docs:build` + `content:validate` |

### 验证基线（2026-11-28）

```text
architecture:check       通过（59 个源文件）
typecheck                通过
test                     77 passed（14 个文件）
content:validate         通过（326 道已发布题）
content:check-duplicates 0 对重复（346 道已发布题）
docs:build               通过
playwright test          132 passed（chromium + mobile）
```

