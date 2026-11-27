# 架构降熵与规范化治理

> 本文件是架构治理任务的主进度记录。中断后以真实 Git 环境、文件改动与测试产物为准对账。

## 1. 目标与边界

把代码库收敛为「单一事实来源、唯一标准实现、深模块、高内聚低耦合、变更局部化、删除优先、可执行架构」的工程系统。

- 执行分支：`codex/architecture-governance`（隔离 worktree，基础提交 `755a01b`）。
- 范围：`src/`、`docs/.vitepress/`、`scripts/`、`tests/`。
- 不可破坏：现有功能、IndexedDB 数据结构与历史备份格式、课程 ID/路由、题目 ID、对外契约。
- 数据保护：页面层不得直接访问 IndexedDB；判分/组卷/统计/校验等规则必须位于独立模块并有测试。

## 2. 架构地图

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
| 课程进度/练习/考试/错题/收藏/笔记/Pilot/设置 | `src/storage/repositories/*`（IndexedDB） | 页面层仅调用 Repository |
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
| D1 | `src/domain/exam/exam-scoring.ts` | 答案正确性排序比较在 `isAnswerCorrect`/`scoreQuestion` 重复；逐题计分在 `scoreExam`/`computeDomainStats` 重复 | 待迁移为唯一实现 |
| D2 | `scripts/validate-content.ts` | 课程元数据校验内联在脚本中，而非领域模块 | 待提取 |
| D3 | `src/storage/backup.ts` | 8 张表的清单在读取/导入/清空三处重复 | 待统一 |
| D4 | 多个仓库 | 时间戳 `new Date().toISOString()` 与 `nowIso()` 并存 | 待归一 |
| D5 | `src/storage/backup.ts` | `APP_VERSION = '0.1.0'` 与 `package.json` 重复 | 记录，低优先级 |
| D6 | 主题偏好 | localStorage 与 IndexedDB 双写（有意设计） | 记录，保留 |
| D7 | `src/domain/lab/engine.ts` | 局部 `nextIndex` 遮蔽模块函数 `nextIndex` | 待清理 |
| D8 | `src/content/index.ts` | JSON 导入使用 `as unknown as` 强转 | 记录，低优先级 |
| D9 | `docs/.vitepress/config.mts` | 重新导入 `curriculum.json` 并强转 | 待评估 |

## 5. 规范偏离清单

| ID | 偏离 | 建议 |
| --- | --- | --- |
| V1 | 缺少架构/依赖方向的自动化约束（如 eslint-boundaries） | 建立轻量 AST 检查或 ESLint 规则 |
| V2 | `config.mts` 因 VitePress 配置加载限制使用相对路径与 JSON 强转 | 提取共享课程访问器后统一 |
| V3 | 无 CI 强制 `content:check-duplicates` | 评估纳入 verify |

## 6. 任务池

| Task | 目标 | 状态 | 验收 |
| --- | --- | --- | --- |
| G1 | 建立治理主记录与 ADR 约定 | COMPLETED | 本文件 + `adr/README.md` |
| G2 | 判分逻辑归一为唯一实现（D1） | PENDING | 单测 + typecheck |
| G3 | 课程校验提取到领域模块（D2） | PENDING | 单测 + content:validate |
| G4 | 备份表清单统一（D3） | PENDING | 单测 + typecheck |
| G5 | 时间戳生成归一（D4） | PENDING | 单测 + typecheck |
| G6 | 实验引擎局部变量命名清理（D7） | PENDING | 单测 + typecheck |
| G7 | 架构防回归约束（V1） | PENDING | 新增 lint/脚本 |
| G8 | 配置与内容共享课程访问器（D9） | PENDING | typecheck + docs:build |

## 7. 执行记录

每批迁移完成后在此追加：提交哈希、修改文件、验证命令与真实输出摘要。

## 8. 验收标准映射

| 验收标准 | 证据位置 |
| --- | --- |
| 每种核心业务概念有唯一权威实现 | 第 4 节重复清单逐项闭环 |
| 每个核心模块职责清晰、接口公开 | 第 2 节架构地图 |
| 无未经说明的多套实现 | 第 4 节（D6 为有意双写） |
| 无未经批准的循环依赖 | 第 2.2 节 + 待建 V1 约束 |
| 业务逻辑与 UI/存储/框架解耦 | 第 2 节分层 |
| 新增功能可在明确边界内完成 | 第 2 节 |
| 关键规范有自动化防回归 | Task G7 |
| 功能/数据/契约得到保留 | 每批 `typecheck` + 单测 + `docs:build` + `content:validate` |

