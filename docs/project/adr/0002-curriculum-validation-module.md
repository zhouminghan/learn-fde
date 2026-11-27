# ADR-0002：课程校验归属领域模块

- 状态：Accepted
- 日期：2026-11-27

## 上下文

`scripts/validate-content.ts` 内联了课程元数据校验（课程 ID 唯一、路由唯一、module/domain 引用完整、prerequisites/relatedLessonIds 引用完整、Anthropic 来源必须标注 sourceAccess）。校验规则是业务规则，却只存在于 CLI 脚本中，无法被单元测试直接覆盖，也无法被其他调用方复用。

备选方案：

1. 提取到 `src/domain/curriculum/validate-curriculum.ts`，脚本调用之。
2. 提取到 `src/content/` 与内容加载器合并。
3. 保持内联。

## 决策

采用方案 1：课程校验是领域规则，归属 `src/domain/`，与题库校验（`exam-validator.ts`）同级。`scripts/validate-content.ts` 仅作为 CLI 入口聚合各校验器并处理退出码。

## 后果

- 正向：课程规则可被单测直接覆盖，单一事实来源。
- 负向：新增一个领域模块文件。
- 迁移：`scripts/validate-content.ts` 从内联改为导入调用。

