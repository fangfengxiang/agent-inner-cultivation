// 原课目录与网站路由。完整正文唯一来源为 engineering-studies/openworker/NN/lesson.md。
export const openworkerCourse={
  "title": "Agent Harness Engineering",
  "official": "https://www.deeplearning.ai/courses/agent-harness-engineering",
  "announcement": "https://community.deeplearning.ai/t/new-course-agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness/896782",
  "outline": "https://www.beri.net/learning/dlai-agent-harness-engineering",
  "outline2": "https://readcopilot.ionichina.com/articles/73724",
  "notice": "已核实原课公开目录、发布公告、主题与固定版本工程资料；本文为完整五讲独立中文伴读。尚未取得原视频逐段字幕或官方实验 ZIP，非逐段视频复述。源码验证与真实模型测试状态分别记录。",
  "lessons": [
    {
      "id": "01",
      "title": "用 Harness 封装 LLM 构建 Agent",
      "en": "Build an Agent by Wrapping an LLM with a Harness",
      "time": "8 分钟",
      "scope": "公开课程介绍确认文件整理任务与重复调用模型的机制；具体视频讲解尚未直接核实。",
      "path": "engineering-studies/openworker/01",
      "lessonDiagrams": [
        "diagrams/01-before-after.svg",
        "diagrams/02-loop.svg",
        "diagrams/03-sequence.svg"
      ]
    },
    {
      "id": "02",
      "title": "为什么需要 Agent Harness 工程",
      "en": "Why Agent Harness Engineering",
      "time": "8 分钟",
      "scope": "公开目录及课程介绍描述不同 Agent 的对照；具体视频中的图和例句尚未取得。",
      "path": "engineering-studies/openworker/02",
      "lessonDiagrams": [
        "diagrams/01-three-agents.svg",
        "diagrams/02-architecture.svg",
        "diagrams/03-boundary.svg"
      ]
    },
    {
      "id": "03",
      "title": "Agent 安全：实现 Guardrails",
      "en": "Agent Safety: Implementing Guardrails",
      "time": "8 分钟",
      "scope": "公开课程梗概明确敏感文件、API Key 脱敏和移动前审批三个案例；以下结合 SDK 指南解释。",
      "path": "engineering-studies/openworker/03",
      "lessonDiagrams": [
        "diagrams/01-three-boundaries.svg",
        "diagrams/02-redaction.svg",
        "diagrams/03-approval.svg"
      ]
    },
    {
      "id": "04",
      "title": "Agent 记忆",
      "en": "Agent Memory",
      "time": "5 分钟",
      "scope": "公开梗概确认偏好复用及上下文压缩主题；具体视频内容待直接核实。",
      "path": "engineering-studies/openworker/04",
      "lessonDiagrams": [
        "diagrams/01-preference.svg",
        "diagrams/02-context.svg",
        "diagrams/03-scopes.svg",
        "diagrams/04-compaction.svg"
      ]
    },
    {
      "id": "05",
      "title": "跟随吴恩达动手构建",
      "en": "Practice Build with Andrew",
      "time": "13 分钟视频 + 10 分钟实验",
      "scope": "公开发布信息确认使用 Coding Agent 及 AI 指导的 Practice Build；尚未进入原实验，不复刻原题或检查器。",
      "path": "engineering-studies/openworker/05",
      "lessonDiagrams": [
        "diagrams/01-build-run.svg",
        "diagrams/02-local-lifecycle.svg",
        "diagrams/03-verification.svg"
      ],
      "checklist": [
        "新建演示目录，确保全为合成数据",
        "观察读取和模型继续决策",
        "批准移动并检查文件状态",
        "拒绝移动并确认没有执行",
        "验证越界和覆盖被阻止",
        "扩展记忆后验证偏好复用",
        "记录失败与未完成事项"
      ]
    }
  ]
};
