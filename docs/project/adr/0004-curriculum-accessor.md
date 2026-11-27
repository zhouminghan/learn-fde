# ADR-0004：课程数据访问器单一来源

- 状态：Accepted
- 日期：2026-11-28

## 上下文

`curriculum.json` 被 `src/content/index.ts` 与 `docs/.vitepress/config.mts` 两处重复导入并各做一次 `as unknown as Curriculum` 强转，课程查找辅助 `lessonById`/`domainById` 也散落在内容桶文件中。课程数据是核心契约，却存在两个装载入口。

备选方案：

1. 新建 `src/content/curriculum.ts`，持有唯一的类型化 `curriculum` 常量与查找辅助，`index.ts` 与 `config.mts` 均从它导入。
2. 保持 JSON 双入口，仅去重查找辅助。
3. 保持现状。

## 决策

采用方案 1：课程数据与查找辅助集中在 `src/content/curriculum.ts`，该模块使用相对路径类型导入（不依赖 `@` 别名），因此 VitePress 配置（Node 构建期加载）与客户端内容桶均可使用。

## 后果

- 正向：`curriculum` 强转只有一处，查找辅助与数据同址，变更局部化。
- 负向：新增一个内容子模块。
- 迁移：`config.mts` 与 `src/content/index.ts` 改为从该模块导入。

