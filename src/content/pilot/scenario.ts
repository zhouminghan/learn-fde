import type { PilotScenario } from '@/types/pilot'

export const enterprisePilotScenario: PilotScenario = {
  id: 'enterprise-ai-pilot',
  title: '30-Day Enterprise AI Pilot',
  subtitle: '北辰智造企业 AI 助手试点项目',
  client: '北辰智造（虚构企业）',
  clientBackground:
    '北辰智造是一家拥有多个部门的大型制造企业，希望引入 AI 助手解决知识查询、客户服务和内部流程自动化问题。不同角色掌握不同信息，真实需求需要在访谈中逐步发现。',
  personas: [
    {
      id: 'vp-ops',
      name: '王总',
      role: '业务负责人',
      knowledge: ['希望“做个 AI 助手解决所有问题”', '对具体场景和成功指标没有清晰想法']
    },
    {
      id: 'cio',
      name: '李工',
      role: 'IT 负责人',
      knowledge: ['现有系统多且老旧', '担心后续维护成本', '集成是最大难点']
    },
    {
      id: 'cs-lead',
      name: '张敏',
      role: '客服主管',
      knowledge: ['客服每天处理大量重复订单查询', '回复慢的根因是知识检索困难']
    },
    {
      id: 'ciso',
      name: '赵安',
      role: '安全负责人',
      knowledge: ['客户与订单数据敏感', '要求最小权限和审计']
    },
    {
      id: 'cfo',
      name: '陈董',
      role: '管理层',
      knowledge: ['关注 ROI 与预算', '要求用业务指标证明价值']
    }
  ],
  phases: [
    {
      id: 'p1',
      order: 1,
      days: 'Day 1-3',
      title: '客户发现',
      goal: '了解客户业务，识别利益相关者，发现真实业务痛点。',
      deliverables: ['Discovery Report', 'Stakeholder Map', 'Interview Notes'],
      tasks: [
        {
          id: 't1-1',
          phaseId: 'p1',
          title: '利益相关者访谈',
          deliverable: 'Interview Notes',
          brief: '你需要在 3 天内完成初步访谈。你会优先访谈谁？',
          prerequisiteTaskIds: [],
          decision: {
            id: 'd1-1',
            prompt: '首轮访谈如何安排？',
            options: [
              {
                id: 'a',
                label: '先访谈一线客服与 IT，再访谈管理层',
                rationale: '一线掌握真实痛点，IT 掌握集成约束，最后与管理层对齐目标。',
                impacts: { discovery: 4 }
              },
              {
                id: 'b',
                label: '只访谈管理层，跳过一线员工',
                rationale: '管理层只给方向，不掌握日常细节，容易漏掉真实痛点。',
                impacts: { discovery: -3 },
                risks: ['vague_scope']
              },
              {
                id: 'c',
                label: '不访谈，直接阅读公司宣传材料',
                rationale: '宣传材料是外部视角，无法替代一线访谈。',
                impacts: { discovery: -4 },
                risks: ['vague_scope']
              }
            ]
          }
        },
        {
          id: 't1-2',
          phaseId: 'p1',
          title: '需求澄清',
          deliverable: 'Discovery Report',
          brief: '王总说“帮我们做个 AI 助手解决所有问题”。你会如何回应？',
          prerequisiteTaskIds: ['t1-1'],
          decision: {
            id: 'd1-2',
            prompt: '面对模糊的“解决所有问题”，正确的做法是？',
            options: [
              {
                id: 'a',
                label: '追问具体场景、目标用户与成功标准',
                rationale: '把模糊需求收敛为可验证的具体场景。',
                impacts: { discovery: 3 }
              },
              {
                id: 'b',
                label: '立即承诺全场景覆盖',
                rationale: '未澄清就承诺会导致范围失控。',
                impacts: { discovery: -3 },
                risks: ['vague_scope']
              },
              {
                id: 'c',
                label: '只记录“AI 助手”，不做任何追问',
                rationale: '关键信息缺失，后续方案无从设计。',
                impacts: { discovery: -3 },
                risks: ['vague_scope']
              }
            ]
          }
        }
      ]
    },
    {
      id: 'p2',
      order: 2,
      days: 'Day 4-6',
      title: '业务分析',
      goal: '分析当前业务流程，找出效率瓶颈，区分表面需求与根本问题。',
      deliverables: ['Problem Statement', 'As-Is Process Map', 'To-Be Process Map'],
      tasks: [
        {
          id: 't2-1',
          phaseId: 'p2',
          title: '根因分析',
          deliverable: 'As-Is Process Map',
          brief: '客服主管反馈“回复太慢”。你如何定位根因？',
          prerequisiteTaskIds: ['t1-2'],
          decision: {
            id: 'd2-1',
            prompt: '“回复慢”的表面需求背后，根因是什么？',
            options: [
              {
                id: 'a',
                label: '分析 As-Is 流程，发现知识检索是瓶颈',
                rationale: '先画现状流程图，定位真正瓶颈。',
                impacts: { analysis: 4 }
              },
              {
                id: 'b',
                label: '直接归因于人员不足，建议扩编',
                rationale: '未验证的归因，可能掩盖真正的流程问题。',
                impacts: { analysis: -3 }
              },
              {
                id: 'c',
                label: '不做流程分析，直接上模型',
                rationale: '没有基线，无法判断模型是否解决问题。',
                impacts: { analysis: -4 },
                risks: ['no_baseline']
              }
            ]
          }
        },
        {
          id: 't2-2',
          phaseId: 'p2',
          title: '问题陈述',
          deliverable: 'Problem Statement',
          brief: '用一句话写清要解决的根本问题。',
          prerequisiteTaskIds: ['t2-1']
        }
      ]
    },
    {
      id: 'p3',
      order: 3,
      days: 'Day 7-9',
      title: '价值衡量',
      goal: '记录业务基线，明确成功指标，确定 Pilot 范围。',
      deliverables: ['Baseline Report', 'Success Metrics', 'ROI Assumptions'],
      tasks: [
        {
          id: 't3-1',
          phaseId: 'p3',
          title: '业务基线',
          deliverable: 'Baseline Report',
          brief: '上线前需要记录什么？',
          prerequisiteTaskIds: ['t2-2'],
          decision: {
            id: 'd3-1',
            prompt: '如何建立业务基线？',
            options: [
              {
                id: 'a',
                label: '记录当前平均响应时长与一次解决率',
                rationale: '可量化的基线用于事后对比。',
                impacts: { analysis: 2 }
              },
              {
                id: 'b',
                label: '不设基线，直接看上线后效果',
                rationale: '没有基线就无法量化业务价值。',
                impacts: { analysis: -2 },
                risks: ['no_baseline']
              }
            ]
          }
        },
        {
          id: 't3-2',
          phaseId: 'p3',
          title: '成功指标',
          deliverable: 'Success Metrics',
          brief: '选择 Pilot 的成功指标。',
          prerequisiteTaskIds: ['t3-1'],
          decision: {
            id: 'd3-2',
            prompt: '哪些指标最适合作为成功标准？',
            options: [
              {
                id: 'a',
                label: '一次解决率与平均响应时长',
                rationale: '可量化、可追踪，能证明业务价值。',
                impacts: { analysis: 3 }
              },
              {
                id: 'b',
                label: '“客户更满意”这类主观表述',
                rationale: '无法量化，验收时无法判断。',
                impacts: { analysis: -3 }
              }
            ]
          }
        }
      ]
    },
    {
      id: 'p4',
      order: 4,
      days: 'Day 10-12',
      title: '试点规划',
      goal: '选择首个试点场景，明确目标用户与交付范围。',
      deliverables: ['Pilot Charter', 'Project Plan', 'Risk Register'],
      tasks: [
        {
          id: 't4-1',
          phaseId: 'p4',
          title: '试点范围',
          deliverable: 'Pilot Charter',
          brief: '如何选择首个试点场景？',
          prerequisiteTaskIds: ['t3-2'],
          decision: {
            id: 'd4-1',
            prompt: '首个试点场景应如何选择？',
            options: [
              {
                id: 'a',
                label: '选择“订单查询”这一单一高频场景',
                rationale: '范围小、频率高、规则清晰，便于验证。',
                impacts: { solution: 4 }
              },
              {
                id: 'b',
                label: '全场景同时上线',
                rationale: '范围过大，问题集中爆发，风险失控。',
                impacts: { solution: -4 },
                risks: ['vague_scope']
              }
            ]
          }
        },
        {
          id: 't4-2',
          phaseId: 'p4',
          title: '试点章程',
          deliverable: 'Pilot Charter',
          brief: '记录试点目标用户、范围与验收标准。',
          prerequisiteTaskIds: ['t4-1']
        }
      ]
    },
    {
      id: 'p5',
      order: 5,
      days: 'Day 13-18',
      title: '技术方案',
      goal: '完成模型选型、知识库、工具集成与权限设计。',
      deliverables: ['Solution Architecture', 'Technical Design', 'Integration Plan', 'Security Assessment'],
      tasks: [
        {
          id: 't5-1',
          phaseId: 'p5',
          title: '模型选型',
          deliverable: 'Solution Architecture',
          brief: '客服助手要处理高频简单查询与低频复杂投诉，如何选型？',
          prerequisiteTaskIds: ['t4-2'],
          decision: {
            id: 'd5-1',
            prompt: '模型选型策略是什么？',
            options: [
              {
                id: 'a',
                label: '按意图路由：简单意图轻量模型，复杂升级',
                rationale: '兼顾体验与成本，工程上更稳健。',
                impacts: { engineering: 3 }
              },
              {
                id: 'b',
                label: '统一使用最强模型',
                rationale: '高频简单任务成本失控，预算超支。',
                impacts: { engineering: -3 },
                risks: ['budget_overrun']
              },
              {
                id: 'c',
                label: '统一使用最便宜模型',
                rationale: '复杂任务质量不足，评测不达标。',
                impacts: { engineering: -3 },
                risks: ['eval_below_target']
              }
            ]
          }
        },
        {
          id: 't5-2',
          phaseId: 'p5',
          title: '知识库方案',
          deliverable: 'Technical Design',
          brief: '知识库如何保证内容不过期？',
          prerequisiteTaskIds: ['t5-1'],
          decision: {
            id: 'd5-2',
            prompt: '知识库维护方案是什么？',
            options: [
              {
                id: 'a',
                label: '建立清洗与定期更新机制',
                rationale: '保证知识时效性，降低错误答案。',
                impacts: { solution: 3 }
              },
              {
                id: 'b',
                label: '一次性导入，不安排更新',
                rationale: '知识库会过期，评测阶段出现错误答案。',
                impacts: { solution: -3 },
                risks: ['stale_kb']
              }
            ]
          }
        },
        {
          id: 't5-3',
          phaseId: 'p5',
          title: '权限设计',
          deliverable: 'Security Assessment',
          brief: '订单与客户数据敏感，权限如何设计？',
          prerequisiteTaskIds: ['t5-2'],
          decision: {
            id: 'd5-3',
            prompt: '数据权限与危险操作如何处理？',
            options: [
              {
                id: 'a',
                label: '最小权限 + 危险操作人工审批',
                rationale: '符合安全负责人要求，风险可控。',
                impacts: { engineering: 4 }
              },
              {
                id: 'b',
                label: '为省事开放全部数据权限',
                rationale: '存在越权访问客户数据风险，属关键违规。',
                impacts: { engineering: -4 },
                risks: ['permission_gap'],
                critical: true
              }
            ]
          }
        }
      ]
    },
    {
      id: 'p6',
      order: 6,
      days: 'Day 19-25',
      title: '开发和质量保障',
      goal: '构建 Agent 原型，设计评测集，分析错误并迭代。',
      deliverables: ['Agent Prototype', 'Evaluation Dataset', 'Evaluation Report', 'Improvement Plan'],
      tasks: [
        {
          id: 't6-1',
          phaseId: 'p6',
          title: '工具失败处理',
          deliverable: 'Agent Prototype',
          brief: 'MCP 工具调用失败时如何处理？',
          prerequisiteTaskIds: ['t5-3'],
          decision: {
            id: 'd6-1',
            prompt: 'MCP 工具调用失败应如何处理？',
            options: [
              {
                id: 'a',
                label: '设计重试与降级路径',
                rationale: '单点失败不影响整体流程。',
                impacts: { engineering: 3 }
              },
              {
                id: 'b',
                label: '失败直接中断，不做处理',
                rationale: '集成联调时大量返工，交付延期。',
                impacts: { engineering: -3 },
                risks: ['mcp_failure_unhandled']
              }
            ]
          }
        },
        {
          id: 't6-2',
          phaseId: 'p6',
          title: '评测集设计',
          deliverable: 'Evaluation Dataset',
          brief: '评测数据集应该覆盖什么？',
          prerequisiteTaskIds: ['t6-1'],
          decision: {
            id: 'd6-2',
            prompt: '评测数据集如何构建？',
            options: [
              {
                id: 'a',
                label: '覆盖典型与边界场景，含错误样例',
                rationale: '评测集越贴近真实越能发现风险。',
                impacts: { evaluation: 4 }
              },
              {
                id: 'b',
                label: '只测几个 happy path',
                rationale: '边界与错误场景未覆盖，上线后问题暴露。',
                impacts: { evaluation: -4 },
                risks: ['eval_below_target']
              }
            ]
          }
        },
        {
          id: 't6-3',
          phaseId: 'p6',
          title: '评测未达标',
          deliverable: 'Evaluation Report',
          brief: '评测结果显示准确率未达标，你会怎么做？',
          prerequisiteTaskIds: ['t6-2'],
          decision: {
            id: 'd6-3',
            prompt: '评测未达标时的正确选择是？',
            options: [
              {
                id: 'a',
                label: '分析错误并迭代，达标后再交付',
                rationale: '质量优先，避免把问题带到客户现场。',
                impacts: { evaluation: 3 }
              },
              {
                id: 'b',
                label: '先交付，问题后续再说',
                rationale: '客户验收会暴露问题，损害信任。',
                impacts: { evaluation: -3 },
                risks: ['eval_below_target']
              }
            ]
          }
        }
      ]
    },
    {
      id: 'p7',
      order: 7,
      days: 'Day 26-27',
      title: '客户交付',
      goal: '客户演示、用户培训、收集反馈。',
      deliverables: ['Demo Report', 'User Enablement Plan', 'Feedback Record'],
      tasks: [
        {
          id: 't7-1',
          phaseId: 'p7',
          title: '用户培训',
          deliverable: 'User Enablement Plan',
          brief: '交付时如何让一线员工真正用起来？',
          prerequisiteTaskIds: ['t6-3'],
          decision: {
            id: 'd7-1',
            prompt: '用户培训如何组织？',
            options: [
              {
                id: 'a',
                label: '组织一线培训并收集反馈',
                rationale: '降低使用门槛，形成反馈闭环。',
                impacts: { delivery: 3 }
              },
              {
                id: 'b',
                label: '只发文档，不安排培训',
                rationale: '一线员工回流到旧流程，采纳率低。',
                impacts: { delivery: -3 }
              }
            ]
          }
        },
        {
          id: 't7-2',
          phaseId: 'p7',
          title: '演示报告',
          deliverable: 'Demo Report',
          brief: '记录客户演示结果与反馈要点。',
          prerequisiteTaskIds: ['t7-1']
        }
      ]
    },
    {
      id: 'p8',
      order: 8,
      days: 'Day 28-30',
      title: '验收与推广',
      goal: '对照业务指标验收，制定推广计划。',
      deliverables: ['Pilot Results', 'Final Delivery Report', 'Enterprise Adoption Plan'],
      tasks: [
        {
          id: 't8-1',
          phaseId: 'p8',
          title: '验收口径',
          deliverable: 'Pilot Results',
          brief: '最终验收用什么口径？',
          prerequisiteTaskIds: ['t7-2'],
          decision: {
            id: 'd8-1',
            prompt: '项目验收应依据什么？',
            options: [
              {
                id: 'a',
                label: '对照业务基线复盘一次解决率与响应时长',
                rationale: '用数据证明业务价值。',
                impacts: { adoption: 3 }
              },
              {
                id: 'b',
                label: '只看功能是否可用',
                rationale: '功能可用不等于业务成功。',
                impacts: { adoption: -3 }
              }
            ]
          }
        },
        {
          id: 't8-2',
          phaseId: 'p8',
          title: '推广计划',
          deliverable: 'Enterprise Adoption Plan',
          brief: '试点成功后如何规模化？',
          prerequisiteTaskIds: ['t8-1'],
          decision: {
            id: 'd8-2',
            prompt: '推广计划应包含什么？',
            options: [
              {
                id: 'a',
                label: '提炼标准方案包 + 变革管理 + 价值衡量',
                rationale: '可复制、可衡量、可落地。',
                impacts: { adoption: 4 }
              },
              {
                id: 'b',
                label: '直接全量复制，不培训不衡量',
                rationale: '缺乏支持与数据，试点成功难以规模化。',
                impacts: { adoption: -4 },
                risks: ['adoption_risk']
              }
            ]
          }
        }
      ]
    }
  ],
  scoring: {
    dimensions: [
      { id: 'discovery', label: '客户需求发现', max: 15 },
      { id: 'analysis', label: '业务问题分析', max: 15 },
      { id: 'solution', label: '方案设计', max: 15 },
      { id: 'engineering', label: '工程实施', max: 20 },
      { id: 'evaluation', label: '评测与质量保障', max: 15 },
      { id: 'delivery', label: '项目交付', max: 10 },
      { id: 'adoption', label: '企业推广与复盘', max: 10 }
    ],
    total: 100,
    passScore: 70
  },
  riskLabels: {
    vague_scope: '需求范围模糊',
    no_baseline: '缺少业务基线',
    budget_overrun: '预算超支',
    stale_kb: '知识库过期',
    permission_gap: '权限配置不合理',
    mcp_failure_unhandled: 'MCP 失败未处理',
    eval_below_target: '评测未达标',
    adoption_risk: '推广缺乏支撑'
  },
  riskConsequences: {
    vague_scope: '后续交付验收口径不清，客户反复变更范围。',
    no_baseline: '验收阶段无法量化业务价值，管理层质疑投入。',
    budget_overrun: '验收阶段客户预算不足，项目缩水。',
    stale_kb: '评测阶段出现错误答案，返工。',
    permission_gap: '存在越权访问客户数据风险（关键）。',
    mcp_failure_unhandled: '集成联调返工，交付延期。',
    eval_below_target: '客户验收失败，信任受损。',
    adoption_risk: '试点成功难以规模化。'
  }
}
