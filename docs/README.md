# AdAgent Demo

一个基于前端静态页面的「智能营销助手」交互 Demo，用于演示对话式营销 Agent 的核心工作流，包括投放策略生成、广告文案生成、素材裂变、数据归因和 A/B 实验设计。

## 项目目标

该 Demo 对应上层 PRD《AI智能营销助手》的概念验证，重点展示：

- 对话式输入 + Skill 路由的交互形态
- 多角色营销场景下的工作流串联（优化师 / 设计师 / 管理层）
- 结构化结果输出（Markdown、表格、阶段进度、下载卡片）

## 功能概览

### 1) Skill 唤起与输入区

- 在输入框输入 `/` 或 `、`，弹出 Skill 菜单
- 选择 Skill 后，会在输入框前插入彩色 Skill 胶囊与引导文案
- 发送按钮根据输入状态自动激活

### 2) 营销策略 Skill（`/营销策略`）

- 若正文为空，会自动填充内置示例需求
- 输出结构化 Markdown 报告（需求摘要、预算拆解、账户结构、执行节奏、风险门禁）

### 3) 广告文案 Skill（`/广告文案`）

- 首轮进入参数采集流程（平台 / 目的 / 人群）
- 提交后展示多阶段“思考中”进度
- 最终给出文案结果与 CSV 下载卡片（前端模拟下载）

### 4) AB 实验 Skill（`/AB实验` 或关键词触发）

- 首轮输出实验信息收集问题清单
- 自动填入示例参数后发送，生成完整 A/B 测试方案（含样本量、指标、分流、配置与风险）

### 5) 其他 Skill

- `/素材裂变`：返回多尺寸素材位示意（1080x1920 / 1080x1080 / 1280x720）
- `/数据归因`：返回 ROI 与转化成本摘要卡片

### 6) 布局与体验

- 左侧栏支持折叠
- 首屏输入态与聊天态可切换
- 适配移动端（`max-width: 900px` 的响应式样式）

## 技术栈

- 原生 HTML / CSS / JavaScript
- [Remix Icon](https://remixicon.com/)（图标）
- [marked](https://marked.js.org/)（Markdown 渲染，CDN 引入）
- Google Fonts（Inter，CDN 引入）

## 目录结构

```text
demo/
├── index.html      # 页面结构与主容器
├── style.css       # 全局样式、聊天样式、响应式样式
└── app.js          # 交互逻辑、Skill 路由、模拟结果与下载
```

## 本地运行

建议使用本地静态服务器运行（而不是直接双击 HTML）：

```bash
cd "智能营销agent/demo"
python3 -m http.server 5500
```

浏览器访问：

- `http://localhost:5500`

说明：

- 项目依赖 CDN（`marked`、`remixicon`、Google Fonts），需可访问外网
- 当前不依赖后端服务，所有结果为前端模拟生成

## 关键交互入口（代码定位）

- Skill 菜单与输入监听：`app.js` 中 `mainInput.addEventListener('input', ...)`
- 发送主流程：`handleSend()`
- 广告文案参数提交：`window.submitCopyOptions()`
- CSV 模拟下载：`window.triggerMockDownload()`

## 已知注意事项

- 该项目是演示型前端原型，未接入真实 MCP / 数据平台 / 投放 API
- `app.js` 的通用回退分支中引用了未定义变量 `userMessage`，在非特定路径下可能触发报错，建议后续修复为 `skillPrefix + bodyText`

## 后续可扩展方向

- 接入真实 Agent Orchestrator 与工具调用链（策略 / 文案 / 报表）
- 将内置示例数据替换为真实投放与归因数据
- 补充会话持久化、任务历史搜索和权限体系
