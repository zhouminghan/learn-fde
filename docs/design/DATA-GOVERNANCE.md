# 课程数据治理字段说明

本文定义课程与题库元数据中新增字段的含义与约束，作为内容维护的参考。

## 课程元数据（LessonMeta）

| 字段 | 类型 | 含义 | 必填 |
| --- | --- | --- | --- |
| sourceType | official / supplementary / anthropic | 内容来源体系：official=腾讯云官方课程，supplementary=补充专题，anthropic=Anthropic 课程融合 | 是 |
| sourceName | string | 来源体系的可读名称，如 Anthropic FDE 课程、Anthropic 官方文档 | 否 |
| officialCourseId | string | 对应官方课程的稳定标识（如 Anthropic 官方课程名） | 否 |
| sourceAccess | public / partner_only | 来源访问性：公开或仅合作伙伴 | 否（anthropic 必填） |
| sourceVerifiedAt | string | 来源最后核验日期（ISO 日期） | 否 |
| sourceUrls | string[] | 官方来源链接 | 是 |
| lastVerifiedAt | string | 内容最后核验日期 | 是 |
| learningObjectives | string[] | 本章学习目标 | 建议 |
| prerequisites | string[] | 前置课程 lessonId 列表 | 建议 |
| learningOutcomes | string[] | 学完后的可验证产出 | 建议 |
| relatedLessonIds | string[] | 关联课程 lessonId 列表 | 建议 |
| contentStatus | draft / published | 内容状态 | 否 |

## 题库元数据（Question）

| 字段 | 类型 | 含义 | 必填 |
| --- | --- | --- | --- |
| sourceType | knowledge_based / official_doc / original / simulation | 来源类型：基于官方知识点、官方公开资料、原创、模拟情景 | 是 |
| authorNote | string | 来源标注（OFFICIAL_PUBLIC_REFERENCE / ORIGINAL / SIMULATION） | 建议 |
| examEligible | boolean | 是否进入「官方公开蓝图」模拟考试池；false 表示仅用于练习与浏览 | 否（默认参与） |

## 约束

- lessonId 与 lesson path 必须稳定唯一，不通过临时索引生成。
- prerequisites 与 relatedLessonIds 必须引用已存在的 lessonId，由 content:validate 校验。
- 修改考试记录结构前需验证历史快照兼容性；本次仅增量加表与加可选字段。
