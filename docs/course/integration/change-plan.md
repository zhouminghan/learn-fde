# 课程改造方案与影响分析

## 1. 保留

- 现有全部 24 个章节正文、ID、路由。
- 现有模块 1-5 与知识域 D1-D7。
- 现有题库、题目 ID、历史考试记录与学习进度。

## 2. 融合

- Claude Code in Action 并入 A4。
- Agent Skills 并入 A5（与 MCP 同课区分边界）。

## 3. 扩展

- A1 扩展 1.1/1.2 的能力边界内容。
- A6 扩展 S3 的交付方法论。

## 4. 新增

- A1 AI 能力边界与局限。
- A2 Claude 模型选型方法。
- A3 Claude Platform 平台能力。
- A4 Claude Code 开发实践。
- A5 MCP 与 Agent Skills。
- A6 企业交付方法论。
- A7 企业规模化推广。

## 5. 平台专项

- A3 Claude Platform、A4 Claude Code 为平台专项，明确区别于腾讯云 ADP。

## 6. 暂缓

- 无 DEFERRED 项。Partner-only 课程的受限正文不转录，仅基于公开资料补充通用知识，已在来源文档说明。

## 7. 原有重复

见 duplication-report.md，无整章删除。

## 8. 数据与路由影响

- 新增课程 ID 为稳定字符串（A1-A7），不通过临时索引生成。
- 新增课程路由位于 /course/05-anthropic/，不与现有路由冲突。
- IndexedDB 表结构不变，仅课程进度按新 lessonId 增量写入。
- 题库新增文件关联 A1-A7，复用 D1-D7 知识域，不改考试蓝图。
- 课程来源元数据以可选字段扩展，历史数据仍通过校验。

## 审批项

本方案无删除、无许可证修改、无生产部署，不需要人工审批。
