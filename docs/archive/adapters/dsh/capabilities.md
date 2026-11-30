# DSH 特性能力档案

> 本文件只写能力与探测方法，不写版本号：适配基线（含复核命令）见**源码仓库** `ARCHITECTURE.md`「环境适配基线」，
> 部署副本不含该文件。能力随 profile bundles 与 agent preset 变化：**先探测，再依赖**。

## 探测（会话内一次）

| 目标 | 方法 |
| --- | --- |
| 工具面 | `cordis_inspect_query(host, Tool, listTools)` |
| 组件面（Service / Event / Config / Slots / Theme / Builtins） | `cordis_inspect_list` → `cordis_inspect_query(platform, provider, method)` |
| 单包活配置 | `cordis_inspect_query(host, Config, listConfigs, { name: '<包名>' })`（`status` 不是启用状态） |
| 当前组合 | `$DSH_PROFILE` · `$DSH_PROFILE_DIR`（`package.json` 的 `dsh.profile.bundles`、`cordis.patch.yml`）· `$DSH_HOME` |

## 环境识别（DSH 特征）
- 环境变量 `DSH_*`（`DSH_HOME` / `DSH_PROFILE` / `DSH_PROFILE_DIR` / `DSH_SESSION_ID` / `DSH_WEB_URL` / `DSH_SHELL`）
- 工具签名 `pwsh` / `cordis_inspect_*` / `job_*` / `skill` / `plugin_manager` / `team_task_*`；系统提示含 DeepSeek Harness

## 技能子系统
- 发现根（rank 小者优先；同名冲突时后者被忽略并告警）：

| rank | 来源 | 路径 |
| --- | --- | --- |
| 100 | project-dsh | `<项目根>/.dsh/skills` |
| 200 | project-agents | `<项目根>/.agents/skills` |
| 300 | custom | 配置 `customSkillDirs` |
| 400 | user-dsh | `$DSH_HOME/skills`（跳过 `.system`） |
| 500 | user-agents | `~/.agents/skills` |

  项目根 = 最近的含 `.git` 祖先；无则用 cwd。
- 形态：`<root>/<name>/SKILL.md` 或 `<root>/<name>.md`；**不递归发现** `**/SKILL.md` → `professions/`、`references/` 不会被注册为技能（伞形单技能成立的前提）。
- frontmatter：必填 `name`（kebab-case）+ `description`；可选 `whenToUse`、`metadata`、`disable-model-invocation`、`user-invocable`；布尔仅接受 true / false、yes / no、on / off、1 / 0（大小写不敏感），非法值 = 整个技能被丢弃（只留告警，模型侧看不到诊断）。
- 目录只发 name + 截断描述（默认上限 500 字符，`catalogDescriptionMaxLength`），**`whenToUse` 不渲染** → 触发词必须写进 `description`。
- 生效：新增 / 改名 / 删除技能（含改 frontmatter）由 watcher 刷新，无需重启；正文每次加载重读（改正文即时生效）；`references/` 等资源子树变更不触发目录刷新。
- 目录整表替换且 append-only；用户 `/name` 手势注入正文后，不得再调 `skill` 工具重复加载同一技能。
- ⚠️ 组合相关：Web / 桌面组合禁用宿主层技能行，改由 **agent preset** 挂载 `skill-filesystem`（preset 的 `customSkillDirs` 指向内置技能目录，默认仍含项目 / 用户根）。**不可假定 `skill` 可用**：`skill <name>` 返回 unknown 即当前组合目录为空或该根未被扫描 → 不重试同一名字，改用 read 直读技能目录；um 规则一律以 read 直读为准，`skill` 仅作可选入口。

## 子 Agent 与团队
- `subagent`（独立上下文）· `subagent_fork`（继承本会话已完成轮次）：一次性委派，默认后台，完结自动通知；结果不自动流入本会话（需回报）。
- 团队（profile 挂 agent-team 时）：
  - 工具组 `spawn_teammate` · `send_message` · `list_agents` · `wait_agent` · `interrupt_agent` + `team_task_create` / `list` / `get` / `update`；Lead 与成员拿到同一套 schema，执行侧鉴权（仅 Lead 可 spawn / interrupt）。
  - 成员身份 = `list_agents` 的 `target`（无 session id）；消息与任务 owner 均用 target，Lead 的 target 为 `lead`。
  - `send_message` 返回 accepted = 已投递，queued = 已入库待投；**queued 禁止重发**。
  - `wait_agent` 只观测其它成员的后续变化；无成员运行 / 创建中 → 立即 `noProgress`（先唤醒成员再等）；醒来先重新 `list_agents`。
  - `list_agents` 的 `inactive` = 无轮次在执行，≠ 完成 / 失败 / 等待；`provisioning` / `failed` 描述创建过程。
  - 任务板：`get` 取 revision → CAS `claim` / `complete`；revision 过期被拒（不覆盖新工作）；`blocked_by` 为依赖；`write_scopes` 仅建议写域，**不是锁**——同文件并发仍靠纪律（prohibitions #15）。
  - 默认上限：成员 8 · 任务 256 · 每成员待投消息 64 · 单条消息 64 KiB。
  - 固定策略：仅用户显式要求团队 / 队友时才创建；Lead 必须等齐必需成员再给结论。
- 名字接管：team profile 禁用 legacy `tool-subagent*` 行，故 `send_message` / `interrupt_agent` / `list_agents` 在本组合下指 Team 成员；无 team 的组合下指 subagent 控制面。判据 = `list_agents` 是否可用。

## 编排与路由
- `workflow`：脚本扇出（`agent` / `pipeline` / `parallel` / `phase` / `log`）；`agent` 可带受限 schema（仅 type / properties / required / additionalProperties / items / enum / const / oneOf）与 provider / model 覆盖；子代理失败 → null；hook 误用或超限 → 整个脚本终止；脚本内无 fs / 网络 / 计时器。
- 模型路由：`subagent` 可带 provider / model / reasoning_effort；先用 `list_subagent_models` 查已注册路由（目录仅为参考）。

## 插件与配置
- 只读探测优先：`cordis_inspect_*`（先 list 再 query，禁止猜 provider / method）。
- 持久化安装与启停：`plugin_manager`（list 先行；影响整个 profile；可能执行构建脚本；版本豁免须用户明示风险）。
- 动态插件 define / run / stop / undefine 在当前组合已不暴露 → 需要插件能力时走 `plugin_manager` + 工作区包；不手写 profile 的 `package.json` / `cordis.patch.yml`，不在 profile 目录跑 pnpm。
- HMR：仅开发态 watcher 运行时 client 插件可免刷新重载；其余改动需重建 Web 产物并刷新页面。

## 权限、沙箱与审批
- 文件策略 read-only / workspace-write / danger-full-access 与审批 ask / never 由会话或 profile 决定（`$DSH_PROFILE_DIR/cordis.patch.yml` 的 permission 行可核对）。
- read-only 下 pwsh 为 ConstrainedLanguage（.NET 静态调用 / Add-Type / COM / 反射不可用）；受限模式下子进程管道捕获输出 EPERM 属文档化边界（Node 默认 `stdio: 'pipe'`）→ 改 inherit / ignore 或重构命令，别换法硬试。
- 被拒 = 策略拒绝，禁止绕道；审批禁用时止步回报。**护栏**：审批 never + danger-full-access ⇒ 平台无护栏，唯一防线 = skill 门禁（prohibitions A–E + destructive-ops-gates D0–D3）+ git 恢复点；确认通道 = `ask_user_question`（平台审批弹窗不是替代品）。

## 上下文、缓存与时间
- 压缩：原生 compaction + tool-result pruner（超阈值保留头尾），波间自动收缩；缓存稳定：指令零动态值，技能目录与注入消息 append-only。
- 时间：装了 schedule bundle 的会话每步追加时钟读数（当前时刻 + 浏览器时区 + 距上条可见消息间隔）——「最新 / 现在」优先用它或环境命令取锚点。

## 交付与执行
- `present` 把既有文件声明为交付物（卡片、不复制内容），Office / 表格 / 幻灯片等以文件为交付物时使用。
- `load_workspace_dependencies` 给出捆绑 Python / Node / pnpm 绝对路径与库版本：Office 优先用捆绑 Python 库，Node 脚本用返回的 node + pnpm 路径。
- `pwsh` 独立进程无状态；后台任务用 `job_*` 管全生命周期，完结自动通知，勿轮询。
