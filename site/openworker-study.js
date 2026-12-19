// 原课程顺序伴读；并非原视频转录。
export const openworkerCourse={
  "title": "Agent Harness Engineering",
  "official": "https://www.deeplearning.ai/courses/agent-harness-engineering",
  "announcement": "https://community.deeplearning.ai/t/new-course-agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness/896782",
  "outline": "https://www.beri.net/learning/dlai-agent-harness-engineering",
  "outline2": "https://readcopilot.ionichina.com/articles/73724",
  "notice": "已核实发布公告、公开目录和固定版本 OpenWorker 工程资料；五段原视频、逐段字幕与完整实验尚未直接取得。以下为按原课已知顺序撰写的独立中文伴读与源码印证，并非逐段复述或完整原课替代品。",
  "lessons": [
    {
      "id": "01",
      "title": "用 Harness 封装 LLM 构建 Agent",
      "en": "Build an Agent by Wrapping an LLM with a Harness",
      "time": "8 分钟",
      "scope": "公开课程介绍确认文件整理任务与重复调用模型的机制；具体视频讲解尚未直接核实。",
      "sections": [
        [
          "从一个文件整理请求开始",
          "假设 Downloads 里堆满会议记录、发票和旅行笔记。我们想让程序真正把文件整理到合适的目录，而不只是写出整理建议。一次普通的模型调用可以给出建议，却不会自行获得操作文件系统的能力。"
        ],
        [
          "让模型能够观察、行动、再次判断",
          "外层程序先把任务和可用工具交给模型。模型提出列目录请求，程序执行后返回结果。模型再根据文件名决定是否阅读内容，之后提出分类和移动方案。工具操作的成功或错误需要再次传回模型，才能决定继续还是结束。这里的要点是模型参与选择下一步，而不是把所有步骤预先写死。"
        ],
        [
          "从一次工具调用理解循环",
          "例如读取 note-1.txt：业务上是确认文件属于什么类别；数据上是路径参数和文件内容；控制上是模型请求、Harness 调度、应用回调和工具结果的返回。它们是同一事件的不同观察角度。"
        ],
        [
          "真实实现印证",
          "OpenWorker 的本地整理器注册列目录、读文件、创建目录、删除空目录、移动文件等工具。其示例关闭专用 planning、memory 和 scheduling 功能，说明这些额外机制不是基础执行循环的前提。写操作应遵循第三课讨论的授权边界。"
        ],
        [
          "一点补充",
          "Harness 不只是把模型连到工具：它还承担组织多轮执行、限制资源与处理结束状态的责任。第一课先建立这个直觉，不提前展开复杂 Runtime。"
        ]
      ],
      "diagram": {
        "title": "文件整理任务的往返过程",
        "nodes": [
          [
            "用户",
            "整理文件"
          ],
          [
            "模型",
            "提出列目录"
          ],
          [
            "工具",
            "返回目录结果"
          ],
          [
            "模型",
            "判断分类"
          ],
          [
            "工具",
            "获准后执行并反馈"
          ],
          [
            "模型",
            "继续或结束"
          ]
        ],
        "at": 1
      },
      "code": "tools: ['files.list_files', 'files.read_file', 'files.create_directory', 'files.delete_directory', 'files.move_file']",
      "sources": [
        [
          "文件整理器",
          "skills/openworker-harness-builder/assets/local-script/organizer.mjs"
        ],
        [
          "真实文件工具",
          "skills/openworker-harness-builder/assets/local-script/file-tools.mjs"
        ],
        [
          "SDK 文档",
          "harness/README.md"
        ]
      ]
    },
    {
      "id": "02",
      "title": "为什么需要 Agent Harness 工程",
      "en": "Why Agent Harness Engineering",
      "time": "8 分钟",
      "scope": "公开目录及课程介绍描述不同 Agent 的对照；具体视频中的图和例句尚未取得。",
      "sections": [
        [
          "比较不同 Agent",
          "文件整理器、Coding Agent 和客服 Agent 面向不同任务。文件整理器需要理解目录，编程助手需要编辑代码与运行测试，客服助手需要查询工单并遵循政策。但它们都需要模型判断、工具执行与反馈。"
        ],
        [
          "哪些东西发生变化，哪些可以复用？",
          "指令说明业务角色和任务约束，工具定义可执行动作；共通的模型调用、循环、会话与执行控制可由 Harness 提供。共享运行机制并不意味着共享权限或工具。"
        ],
        [
          "OpenWorker 如何划分职责",
          "官方 SDK README 将 UI、认证、会话归属、模型、工具和政策的选择交给业务应用。Rust Harness 负责模型调用、执行循环、审批及持久化会话。TypeScript 通过受管理的子进程使用引擎，Rust 可以进程内嵌入；浏览器通过应用服务或 IPC 接入。"
        ],
        [
          "一点补充",
          "将文件整理换成财务问数，业务工具和规则都会改变。虽然部分运行机制可复用，医疗财务数据的权限、指标口径和治理仍需独立设计。这个迁移例子属于本站补充，不是原课内容。"
        ]
      ],
      "table": {
        "title": "三类 Agent 的对照（本站举例）",
        "headers": [
          "应用",
          "指令重点",
          "工具举例"
        ],
        "rows": [
          [
            "文件整理",
            "先读后移，不覆盖",
            "列目录、读取、移动"
          ],
          [
            "编程",
            "修改后验证",
            "读代码、编辑、测试"
          ],
          [
            "客服",
            "遵循业务规则",
            "查工单、更新状态"
          ]
        ],
        "at": 1
      },
      "architecture": true,
      "sources": [
        [
          "SDK 架构与职责",
          "harness/README.md"
        ],
        [
          "集成指南",
          "skills/openworker-harness-builder/references/sdk.md"
        ]
      ]
    },
    {
      "id": "03",
      "title": "Agent 安全：实现 Guardrails",
      "en": "Agent Safety: Implementing Guardrails",
      "time": "8 分钟",
      "scope": "公开课程梗概明确敏感文件、API Key 脱敏和移动前审批三个案例；以下结合 SDK 指南解释。",
      "sections": [
        [
          "第一种风险：不该读的文件",
          "目录里可能有敏感配置。应在读取前判断路径及文件政策，而非先把内容送给模型，再要求它保密。上游示例限定工作目录，拒绝绝对路径、越界和符号链接，但不会自动识别目录中每一种机密文件；敏感文件政策需另设。"
        ],
        [
          "第二种风险：允许读，却不能原样传给模型",
          "正常文档可能意外包含凭证。工具返回后、模型接收前，可以按规则阻断或脱敏。OpenWorker 支持按工具配置结果护栏。模式匹配并不保证无遗漏，需要以实际数据测试。"
        ],
        [
          "第三种风险：动作需要人的授权",
          "移动文件会产生副作用。应将实际源路径与目标路径呈现给用户，允许一次或拒绝。官方示例只对创建目录、删除空目录和移动要求审批，读取不要求。审批后恢复同一次提交，不应重发原任务。"
        ],
        [
          "一点补充：不同边界不能互相替代",
          "路径校验、内容护栏、人工审批和操作系统沙箱解决不同的问题。用户批准某次动作并不绕过硬权限。上游本地示例 sandbox: off 的应用回调仍拥有应用自身权限；工作目录不等于 OS 沙箱。"
        ]
      ],
      "diagram": {
        "title": "脱敏发生在模型看到内容之前",
        "nodes": [
          [
            "读取工具",
            "返回原始文本"
          ],
          [
            "结果护栏",
            "检查并替换秘密"
          ],
          [
            "LLM",
            "接收处理后的结果"
          ]
        ],
        "at": 1
      },
      "approval": true,
      "code": "approvals: { mode: 'only', tools: ['files.create_directory', 'files.delete_directory', 'files.move_file'] }",
      "sources": [
        [
          "受限文件工具",
          "skills/openworker-harness-builder/assets/local-script/file-tools.mjs"
        ],
        [
          "Guardrails 指南",
          "docs/harness/guides/guardrails.md"
        ],
        [
          "审批与流恢复",
          "skills/openworker-harness-builder/references/approvals.md"
        ],
        [
          "整理器实现",
          "skills/openworker-harness-builder/assets/local-script/organizer.mjs"
        ]
      ]
    },
    {
      "id": "04",
      "title": "Agent 记忆",
      "en": "Agent Memory",
      "time": "5 分钟",
      "scope": "公开梗概确认偏好复用及上下文压缩主题；具体视频内容待直接核实。",
      "sections": [
        [
          "第一次问清，第二次还要问吗？",
          "有的用户希望发票按月份分类，有的希望按项目分类。第一次可以询问用户，下一次则尝试复用已经确认的偏好。记忆的价值在于减少重复澄清，而非无差别保存所有信息。"
        ],
        [
          "哪些事实值得被保存？",
          "官方 SDK 支持选择性地保存、查询、读取、更新和遗忘事实。默认每个会话有自己的记忆库；应用可指定 memoryScope，使被授权的会话共享事实，而不共享所有对话。该版本指南的搜索使用文字匹配，不应擅自解释为向量语义检索。"
        ],
        [
          "会话历史、记忆与压缩",
          "会话历史记录已发生的交互；专用记忆保留选定事实；压缩帮助控制模型当前输入规模。即使禁用专用记忆，仍然可以持久保存会话历史。固定版本 compaction.rs 将原始 provider 历史视为权威记录。"
        ],
        [
          "一点补充",
          "过去的偏好并不意味着未来动作自动获得授权。记忆应与租户、用户或项目等作用域绑定，更新和遗忘也需要相应权限。"
        ]
      ],
      "diagram": {
        "title": "偏好如何跨任务复用",
        "nodes": [
          [
            "第一次整理",
            "确认发票按月份分类"
          ],
          [
            "选定记忆",
            "保存用户确认的事实"
          ],
          [
            "第二次整理",
            "检索偏好并遵循当前授权"
          ]
        ],
        "at": 0
      },
      "table": {
        "title": "三个不同对象",
        "headers": [
          "对象",
          "用途"
        ],
        "rows": [
          [
            "历史",
            "记录已经发生的交互"
          ],
          [
            "记忆",
            "保留选择性的事实"
          ],
          [
            "压缩",
            "管理当前模型上下文规模"
          ]
        ],
        "at": 2
      },
      "sources": [
        [
          "记忆工具与作用域",
          "skills/openworker-harness-builder/references/memory.md"
        ],
        [
          "会话与恢复",
          "docs/harness/guides/sessions.md"
        ],
        [
          "压缩实现",
          "harness/runtime/src/compaction.rs"
        ]
      ]
    },
    {
      "id": "05",
      "title": "跟随吴恩达动手构建",
      "en": "Practice Build with Andrew",
      "time": "13 分钟视频 + 10 分钟实验",
      "scope": "公开发布信息确认使用 Coding Agent 及 AI 指导的 Practice Build；尚未进入原实验，不复刻原题或检查器。",
      "sections": [
        [
          "理解原课的实践方式",
          "这门课不要求手写整个 Runtime，而是借助 Coding Agent 与 OpenWorker SDK 构建可运行的文件整理器。原课 Practice Build 环境另有 AI 学习指导者，用于提示、答疑与反馈进度。请进入官方平台体验。"
        ],
        [
          "分清两个 Agent",
          "Coding Agent 帮你编写应用；应用内的整理 Agent 用受限文件工具处理任务。构建者与运行者有不同的工具、目标和权限。不能将编程助手自身的工具直接当成产品的工具集合。"
        ],
        [
          "独立跟练：使用真实上游示例",
          "以下是与原课主题一致的独立跟练，并非官方实验步骤。上游本地示例使用 Node 20+ 以及固定 SDK 0.1.0-beta.7，创建十份合成文件和独立状态目录。模型密钥保存在私有环境文件，模型 ID 根据账号选择。先验证基础读取与审批，再参考独立记忆示例扩展偏好复用；不要直接整理真实 Downloads。"
        ],
        [
          "观察与核实",
          "确认文件移动前后状态，批准一次再拒绝一次，检查越界和覆盖是否被拒绝。若扩展记忆，再验证跨任务偏好复用。上游本地脚本默认关闭专用记忆，不能声称原脚本已具备这项能力。"
        ],
        [
          "回到原课程",
          "完成官方 Practice Build 后，继续原课 Review Questions（公开目录显示计分测验可能需要 Pro）和可选 Glossary。本站不虚构官方测验、检查器或完整术语表。"
        ]
      ],
      "diagram": {
        "title": "构建者与被构建的系统",
        "nodes": [
          [
            "学习者",
            "提出应用目标"
          ],
          [
            "Coding Agent",
            "利用 Builder Skill 构建"
          ],
          [
            "整理 Agent",
            "通过 Harness 调用文件工具"
          ],
          [
            "测试用户",
            "检查行为与结果"
          ]
        ],
        "at": 1
      },
      "checklist": [
        "新建演示目录，确保全为合成数据",
        "观察读取和模型继续决策",
        "批准移动并检查文件状态",
        "拒绝移动并确认没有执行",
        "验证越界和覆盖被阻止",
        "扩展记忆后验证偏好复用",
        "记录失败与未完成事项"
      ],
      "code": "npm install --save-exact @openworkerai/harness-sdk@0.1.0-beta.7",
      "sources": [
        [
          "Builder Skill",
          "skills/openworker-harness-builder/SKILL.md"
        ],
        [
          "Node 跟练说明",
          "skills/openworker-harness-builder/references/local-script.md"
        ],
        [
          "整理器源码",
          "skills/openworker-harness-builder/assets/local-script/organizer.mjs"
        ],
        [
          "文件工具",
          "skills/openworker-harness-builder/assets/local-script/file-tools.mjs"
        ],
        [
          "独立记忆示例",
          "skills/openworker-harness-builder/references/memory.md"
        ]
      ]
    }
  ]
};
