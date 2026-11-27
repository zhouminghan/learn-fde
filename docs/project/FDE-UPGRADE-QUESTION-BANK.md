# 题库治理报告

## 结构合法性

- content:validate 通过：所有题目结构合法，单选恰好 1 答案、多选至少 2 答案、answerIds 均在 options 内、有解析与来源。

## 新增题目

- src/content/questions/anthropic-core.json：20 道（15 单选 + 5 多选），关联 A1-A7 与 D1-D7。
- 来源标注：official_doc（OFFICIAL_PUBLIC_REFERENCE）与 simulation（SIMULATION），authorNote 明确。
- examEligible=false：不进入「官方公开蓝图」模拟考试池；实测 200 次组卷 Anthropic 题出现 0 次。

## 重复治理

- content:check-duplicates：346 道已发布题，完全重复 0 对、高度相似 0 对。

## 历史保护

- 既有 326 道题目与 ID 全部保留，未删除、未改动答案结构。
