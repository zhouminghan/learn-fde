# 数据兼容性报告

## IndexedDB

- DB_VERSION 1 → 2，仅增量新增 pilotRuns 表，历史 7 张表结构不变。
- 历史考试记录、学习进度、错题、收藏、笔记、设置均保留。

## 备份格式

- ExportBundle.data 新增可选 pilotRuns；旧备份（无 pilotRuns）导入时以 [] 兜底，仍可解析。
- parseBackup 接受 pilotRuns 字段往返（单测覆盖）。

## 类型扩展

- LessonMeta 新增字段全部可选，历史 curriculum.json 数据仍通过校验。
- SourceType 追加 simulation，原 knowledge_based/original/official_doc 不受影响。
- Question 新增可选 examEligible，默认参与考试，历史题目不受影响。

## 验证

- 55/55 单元测试、132/132 E2E、46/46 视觉截图通过，无历史数据迁移失败。
