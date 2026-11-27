# 11 门 Anthropic 课程映射矩阵

处理状态枚举：MERGED（融合）、EXTENDED（扩展）、NEW（新增）、PLATFORM_SPECIFIC（平台专项）、DEFERRED（暂缓）。

## 映射总表

| 官方 ID | 官方课程 | 对应现有课程 | 当前覆盖 | 缺失知识点 | 处理方式 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | AI Capabilities and Limitations | 1.1、1.2 | 部分：Token、推理、上下文、模型能力与局限 | 能力边界框架、幻觉、工作记忆、可引导性、上下文限制、任务适配判断 | EXTENDED | A1 |
| 02 | AI Fluency for Builders | 1.1、S1 | 部分：需求分析与判断思路 | 4D 框架、委托与勤勉、辨别模型输出 | EXTENDED | A1 |
| 03 | Claude Platform and Model Foundations | 2.2-A、3.1 | 部分：模型配置、方案选型 | 入口/能力特性/模型/上下文四决策 | PLATFORM_SPECIFIC | A2/A3 |
| 04 | Choosing the Right Claude Model | 2.2-A | 部分：模型配置 | 复杂度、延迟、成本、准确率、上下文、推理、可靠性权衡 | NEW | A2 |
| 05 | Claude Platform 101 | 2.1、2.2、3.x | 同构但为腾讯云 ADP | Claude API、agent loop、managed agents | PLATFORM_SPECIFIC | A3 |
| 06 | Claude Code 101 | 无 | 未覆盖 | 对话驱动开发、代码库理解、日常工作流 | NEW | A4 |
| 07 | Claude Code in Action | 无 | 未覆盖 | 长会话、无人值守、结果校验 | MERGED | A4 |
| 08 | Introduction to Model Context Protocol | 2.2-B、Lab | 部分：MCP 工具调用演示 | Client/Server、Tools/Resources/Prompts、安全边界 | NEW | A5 |
| 09 | Introduction to Agent Skills | 2.2-B | 部分：ADP Skills | Anthropic Agent Skills 定位、与 MCP 区别 | MERGED | A5 |
| 10 | Delivery Methodology | S3 | 部分：项目交付与运维 | 30 天激活节奏、Pilot 先行 | EXTENDED | A6 |
| 11 | Driving Enterprise Adoption of Claude | S1、S2、S5 | 部分：行业方案与沟通 | 组织变革、价值衡量、推广计划 | NEW | A7 |

## 逐门明细

### 01 AI Capabilities and Limitations → EXTENDED（A1）

- 官方学习目标：建立 LLM 能力与局限的准确心智模型。
- 对应知识点：下一 token 预测、知识、工作记忆、可引导性、上下文限制。
- 已有覆盖：1.2 已讲 Token、预训练、推理、上下文与「模型的能力与局限」。
- 缺失：系统化的能力边界判断、幻觉成因与缓解、任务适配与风险分级。
- 最终处理：新增通用核心课程 A1，复用 1.1/1.2 已有基础并扩展。

### 02 AI Fluency for Builders → EXTENDED（A1）

- 官方学习目标：提升构建者 AI 素养，平衡效率与完整交付责任。
- 对应知识点：4D 框架（Delegation、Description、Discernment、Diligence）。
- 已有覆盖：S1 有需求判断，1.1 有基础认知。
- 缺失：委托边界、输出辨别、勤勉核验的显式方法。
- 最终处理：并入 A1，作为「任务适配与风险判断」一节。

### 03 Claude Platform and Model Foundations → PLATFORM_SPECIFIC（A2/A3）

- 官方学习目标：掌握决定会话质量上限的四个前置决策。
- 已有覆盖：2.2-A 模型配置、3.1 技术选型。
- 缺失：以「入口、能力特性、模型、上下文」为框架的显式决策链。
- 最终处理：通用部分并入 A2 模型选型；平台部分并入 A3 Claude Platform，均标注平台边界。

### 04 Choosing the Right Claude Model → NEW（A2）

- 官方学习目标：按任务与成本选择合适模型。
- 已有覆盖：2.2-A 仅涉及配置操作。
- 缺失：选型方法论与多维权衡。
- 最终处理：新增通用课程 A2。

### 05 Claude Platform 101 → PLATFORM_SPECIFIC（A3）

- 官方学习目标：从零构建 Claude Platform 应用。
- 已有覆盖：ADP 产品能力与其同构但平台不同。
- 缺失：Claude 专属 API、agent loop、managed agents。
- 最终处理：新增平台专项课程 A3，明确「Claude Platform ≠ 腾讯云 ADP」。

### 06 + 07 Claude Code 101 / in Action → MERGED（A4）

- 官方学习目标：日常开发工作流 + 长时间无人值守会话。
- 已有覆盖：无系统覆盖。
- 缺失：全部。
- 最终处理：合并为一门平台专项课程 A4。

### 08 + 09 MCP / Agent Skills → NEW + MERGED（A5）

- 官方学习目标：理解 MCP 与 Skills 的定位和区别。
- 已有覆盖：2.2-B 有 ADP 工具、连接器与 Skills，Lab 有 MCP 工具调用。
- 缺失：MCP Client/Server 架构、Tools/Resources/Prompts、Skills 与 MCP 的边界。
- 最终处理：合并为一门通用工程课程 A5，避免把 MCP、Tools、Skills 混为一谈。

### 10 Delivery Methodology → EXTENDED（A6）

- 官方学习目标：FDE 交付方法，含 30 天激活。
- 已有覆盖：S3 项目交付与运维。
- 缺失：Pilot 先行、30 天节奏、分阶段验收。
- 最终处理：新增通用课程 A6，并与 S3 互链。

### 11 Driving Enterprise Adoption of Claude → NEW（A7）

- 官方学习目标：推动企业规模化采纳。
- 已有覆盖：S1/S2 需求与行业方案、S5 沟通表达。
- 缺失：组织变革、价值衡量、推广计划、持续迭代。
- 最终处理：新增通用课程 A7。

## 结论汇总

- MERGED：2 门（07、09）。
- EXTENDED：3 门（01、02、10）。
- NEW：4 门（04、06、08、11，对应新增课程 A2/A4/A5/A7 的知识主体）。
- PLATFORM_SPECIFIC：3 门（03、05，其中 03 的通用部分并入 A2）。
- DEFERRED：0 门。

11 门课程全部有明确处理结论。
