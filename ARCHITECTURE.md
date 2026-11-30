# UM Skills 架构（v7 — 能力自探测）

> 人类阅读文档。面向 Agent 的规则见 `skills/um/SKILL.md`（入口）、`professions/`（分册路由表）与 `references/`。

## 设计目标

1. **能力自探测**：同一套 skill 在任意 agent 宿主下从上下文头 / 工具环境实测能力并映射到槽位，原生优先；规则内不存平台工具清单
2. **Token 最小化**：分层下探（L0→L2），任何一层都不吞并其他层的内容
3. **项目记忆**：`.um.agents/` 硬编码语义索引，解决「升级版本漏改硬编码」
4. **决策合并**：静态/独立决策集一次面板多问；动态分支问题链分批多轮（GUI 弹窗优先）
5. **上下文自适应**：L/M/H 档位 + 波次迭代收缩，步骤完整性优先
6. **缓存稳定**：指令文本零动态值，KV Cache 前缀稳定

## 三层架构

```
L0 基础约束层  um/references/{base-constraints, prohibitions,
                capability-discovery, context-adaptation, decision-panel,
                subagent-orchestration, project-memory}.md
                ← 所有分册引用，单一事实来源

L1 专业编排层  入口 SKILL.md（触发词路由）+ professions/ 五个分册路由表
                umpp（规划）· umcommit（提交）· umrelease（发布）· umreview（审查）
                uma（只读分析，独立于链路）
                ← 每行 Phase 标注：做什么 / read 什么 / 用什么工具 / 决策点

L2 流程规则层  um/references/ 其余 29 个细分文件
                ← 每个 = 一个可独立委派的子任务边界（subagent 只读自己的）
```

## 链路（Skill Chain）

```
umpp（规划）→ umcommit（提交）→ umrelease（发布）
       ↑ 任意阶段可插入 umreview（审查）
uma（只读分析）—— 独立于链路，任意阶段可插入；结论可移交 umpp/umreview 落地
```

## 关键机制

### 能力自探测（会话一次，成本递增；ADR-006）
1. **上下文头**（零成本）：工具清单与描述、技能目录、MCP/插件说明、时间块、权限与审批声明、交付通道
2. **宿主指纹**：环境变量前缀、配置目录、入口 `--version` / `--help`、仓库内 `.<tool>/` 配置
3. **槽位映射**：把观测到的工具映射到 17 个能力槽位（读/写/搜索/命令/后台/确认/清单/技能加载/子代理/规模编排/团队/记忆/网络/代码智能/压缩/交付/扩展管理），每槽位记「原生已验证 / 原生未验证 / 无」
4. **缺口探测**：槽位为空且任务需要 → 批量补测；宿主识别不出 → 全面探索 → 单问用户（dsh / opencode / codex / zcode / qoder / 其他）→ 按名复探 → 最小通用集
- 结论进会话能力档案（可选落盘 `.um.agents/memory/capability-profile.local.md`，不 sync）；工具消失 / 换宿主 → 只重探受影响槽位
- 规则文本零平台工具清单：清单必过期，实测才是事实；识别指纹只缩短探测路径

### 决策面板（一次多问）
- 交互确认工具一次传多个问题 + 结构化选项（GUI 按钮卡片）
- 静态/独立决策集一次多问；动态分支问题链（前问答案改变后问的提出/选项）分批多轮（base-constraints「提问约束」）
- 确认效力 = 硬前置：面板选项未返回 → 对应执行 Phase BLOCKED；commit/push/release 必须人工确认（协议见 references/prohibitions.md）
- 效力层级：确认默认「仅本次」（单次有效，新一轮/内容变更须重新确认）；面板须提供「本会话允许」选项（仅豁免确认项，内容展示不豁免，可随时撤销，会话结束失效）
- 版本选项智能适配：SemVer 项目只给 [major/minor/patch/自定义/skip]；CalVer 项目只给日期选项
- CalVer 链：`YYYY.MM.DD` → 同日追加 `.HHMM` → 同日同刻追加 `.NN`（随机二位数）
- 版本源官方优先：package.json → ... → git tag；`.um.agents` 索引仅为硬编码同步清单

### 波次迭代（步骤完整性优先）
- 流程切波，每波独立可验证；波内只读当前波 reference
- 波间收缩：保留「波摘要 + 证据位置」，细节走宿主原生压缩或疏散 subagent
- 容量不足唯一降级 = 波切更细，绝不删步骤

### Subagent 编排
- 决策树：可并行？环境支持？边界清晰？→ 都不满足则主 agent 串行
- 下探分派：subagent 只带自己链路的 reference，不吞并无关内容
- 生命周期：DoD 明确 → 超时/幻觉中断 → 完成后逐项验证 + 证据回报

### 项目记忆（.um.agents/）
```
constraints/   入库（团队共享）：hardcode-index.md · project-rules.md
memory/        不 sync：*.local.md（能力档案/决策草稿/陷阱）
```
- 硬编码索引：`语义 | 值 | 短路径(文件:行) | 同步说明`，升级按索引逐处同步
- `.um.agents/.gitignore` 自包含（memory/ + *.local.md）

## 历史证据（2026-09-30 复核，v0.5.1 后未发布：平台事实会过期）

> v0.6.0 起不再维护平台事实基线（[ADR-006](docs/adr/ADR-006-capability-discovery-over-adapters.md)）：
> 能力一律由 `capability-discovery.md` 在会话内实测。本节仅保留旧 adapter 的失效证据，
> 用于支撑「静态清单必然过期」的论证；旧清单全文见 `docs/archive/adapters/`。

| 项 | 值 |
|----|-----|
| 复核日期 | 2026-09-30 |
| 运行环境 | DSH 0.2.0-rc.2（nightly desktop；`DSH_PROFILE=desktop`；node 24.18.1 / pnpm 11.7.0） |
| profile bundles | `dsh-base` · `dsh-web-app` · `experimental-agent-team-profile` · `experimental-auto-review` · `experimental-schedule-bundle`（+ 第三方 `um-dsh-websearch`） |
| 复核命令 | ① 工具面 `cordis_inspect_query(host, Tool, listTools)`；② 单包活行 `cordis_inspect_query(host, Config, listConfigs, {name})`；③ 组合 `$DSH_PROFILE_DIR/package.json` + `cordis.patch.yml`；④ 实现事实 = 安装目录 `resources/app.asar` 内 `dsh/node_modules/@deepseek-ai/*/README.md`（asar 头：偏移 4 = headerBuf 长度、偏移 12 = JSON 长度，JSON 从 16 起，数据区起点 = 8 + headerBuf 长度） |

本轮复核修正的过时断言（旧 adapter 写法 → 实测，共 5 条）：

| 旧断言 | 实测（2026-09-30，desktop profile） |
|--------|--------------------------------------|
| `cordis_define` / `cordis_run` / `cordis_stop` / `cordis_undefine` 动态插件工具 | 当前组合不暴露；插件安装/启停走 `plugin_manager`，只读探测走 `cordis_inspect_list` / `cordis_inspect_query` |
| `send_message`「仅 depth-1 续话」 | Team profile 接管同名控制：`send_message` / `interrupt_agent` / `list_agents` 指 Team 成员（target 来自 `list_agents`），legacy `tool-subagent*` 行被该 profile 层禁用 |
| 「技能变更需重启 DSH 生效」 | watcher 刷新新增/改名/删除（含 frontmatter），正文每次加载重读；`references/` 资源子树变更不触发刷新 |
| 部署路径只有 `~/.agents/skills` | 实际按 rank 扫描 5 个根（见「路径约定」）；Web/桌面组合下宿主层技能行被禁用，由 agent preset 挂载 `skill-filesystem` |
| 默认认为 `skill` 工具可直接加载 `um` | 本机 desktop profile 实测 `skill um` / `find-skills` / `agent-experience` 均返回 unknown（会话技能目录为空）→ um 规则改为以 read 直读技能目录为准，`skill` 仅在加载成功时可作入口 |

## Token 账本（按实测字符数估算）

> 实测基准：中文内容 ≈ 1 字符 ≈ 1 token（下界）。实际 token 数取决于分词器，此处为数量级参考；字符数口径 = 去 CRLF 归一化后的字符数（与工作区行尾无关，`scripts/check-consistency.mjs` 同口径复核）。

| 项 | 实测字符数 | 估算 tokens |
|----|-----------|------------|
| 常驻（um 入口 summary） | ~290 字符（实测 description 288） | ~290 |
| 单个 SKILL.md（L1 路由表） | 1,953–3,210 | ~2,000–3,200 |
| L0 基础约束（按需 read，7 文件合计） | 16,340 | ~8,200–16,400 |
| 单个 L2 reference | 761–3,728（平均 1,790） | ~800–3,700 |
| 能力自探测（会话一次，`capability-discovery.md`） | 5,184 | ~5,200（旧三环境 adapter 单环境合计 1,429–7,925） |
| 典型 umcommit 全流程（SKILL + 3 L0 + 3 L2） | 17,642 | ~8,800–17,700（旧版 ~5,000 为 token 估算口径，已统一为字符实测） |
| subagent 单任务分派 | — | ~500–800（任务 + 1 reference + 能力档案摘要） |

> 说明：全流程成本低于「所有 reference 之和」，因为按需加载——每个 Phase 只读自己需要的文件，简单任务（如仅提交无版本升级）只加载 SKILL.md + 1-2 个 L2。
> 能力自探测取代旧三环境 adapter（单环境合计：codex 1,429 · opencode 1,939 · dsh 7,925，取 `docs/archive/adapters/` 实测）：dsh 单次下降约 2.7K，opencode / codex 上升约 3.2–3.8K，换来「不随平台组合过期」与跨宿主统一判定路径；如预算收紧，只读 §0–§2（原则 + 侦察四步 + 槽位表）即可开局，§3–§6 按缺口再读。

## 仓库布局与伞形单技能（ADR-003）

```
um-skills/
├── skills/um/                ← vercel-labs/skills 官方统一顶层容器内的唯一技能
│   ├── SKILL.md              ← 入口路由表：触发词 → 专业分册 + 公共前置
│   ├── professions/          ← 五专业分册（无 frontmatter，不被注册为技能）
│   │   └── umpp.md · umcommit.md · umrelease.md · umreview.md · uma.md
│   └── references/           ← L0+L2 全量唯一副本（单一事实源，含 capability-discovery.md）
└── scripts/check-consistency.mjs  ← 仓库自检（零依赖，不随技能安装）
```

- **canonical 即安装物**：仓库内只有这一份规则源——零复制、零漂移、无生成器；
  编辑直接发生在 `skills/um/` 内，一处生效
- 入口只做路由（触发词 → 分册）与公共前置（base-constraints + prohibitions + capability-discovery）；
  分册保留完整 Phase 路由表，按需懒加载
- 决策演进：桩方案（ADR-001）→ 每技能 vendor（ADR-002）→ 伞形收敛（ADR-003）；
  安装器事实核查见 ADR-002
- 自检脚本只在仓库内运行，不属于技能内容；部署副本 = `skills/um/` 的镜像

## 路径约定（部署后）

```
<技能根>/um/                 ← 单一自包含技能目录
    SKILL.md                 ← 入口路由
    professions/*.md         ← read professions/<name>.md
    references/*.md          ← read references/X.md（能力探测：capability-discovery.md）
```

技能根按 rank 小者优先扫描（以 DSH 技能子系统为例；同名冲突时低优先者被忽略并告警）：

| rank | 来源 | 路径 |
|------|------|------|
| 100 | project-dsh | `<项目根>/.dsh/skills` |
| 200 | project-agents | `<项目根>/.agents/skills` |
| 300 | custom | agent preset / provider 配置的 `customSkillDirs` |
| 400 | user-dsh | `$DSH_HOME/skills`（跳过 `.system`） |
| 500 | user-agents | `~/.agents/skills` |

> 技能仅在**一层**被发现：`<root>/um/SKILL.md` 或 `<root>/um.md`；`professions/`、`references/` 不会被注册成技能（伞形单技能 ADR-003 成立的前提）。

所有引用一律使用**技能内相对路径**：
- `read references/base-constraints.md` ✅
- `read ../core/references/X.md` ❌ — v0.1.x 旧约定，已废弃

## 维护指南

| 变更 | 位置 |
|------|------|
| 改完规则/文档（提交前必做） | 仓库根执行 `node scripts/check-consistency.mjs`（Node ≥ 20.11）：链接+锚点 / 表格列数 / 围栏成对 / 禁词 / 版本同值（VERSION / CHANGELOG / 索引 / README 徽章）/ Token 账本 / 树常量 / 部署副本漂移，全绿（exit 0）才算完成 |
| 能力探测协议（槽位 / 探测动作 / 未知宿主流程） | 只改 `skills/um/references/capability-discovery.md` |
| 新增宿主 | 只在 `capability-discovery.md` §6 识别指纹表加一行（识别证据 + 复探切入点），禁止补工具清单 |
| 发现规则里出现平台工具清单（含 professions / SKILL.md） | 删除清单，改写成 §2 能力槽位与兜底；清单必过期 |
| 平台升级 / 组合变化（profile bundles、agent preset） | 不改规则：槽位映射每次会话实测；规则只保留协议 |
| 安全审计规则 | 只改 `skills/um/references/security-audit.md` |
| 版本规则 | `references/version-detection.md` + `version-tag.md` |
| 新增流程规则 | 一律进 references/（平台相关能力走槽位，不进规则） |
| 分发机制变更 | 见 docs/adr/ADR-003（演进：ADR-001 → ADR-002 → ADR-003 → ADR-005 → ADR-006） |
| 新增专业 | 新建 `skills/um/professions/<name>.md` + 入口路由表加一行 |
| 人类文档 | README.md / ARCHITECTURE.md（禁止 agent 指令混入） |

## 部署

```bash
# 方式一：vercel-labs skills 安装器（单技能即全量 —— ADR-003）
npx skills add unforgetmemory/um-skills

# 方式二：手工复制唯一技能目录（技能根见「路径约定」，project 根优先于 user 根）
cp -r skills/um ~/.agents/skills/
```

> 目标机 v0.1.x 旧布局残留的 `core/` 与四个旧技能目录已无作用，可手动删除；v0.5.x 的 `adapters/` 目录由 v0.6.0 删除（见 ADR-006）。
> 生效方式：新增 / 改名 / 删除技能（含 frontmatter）由技能目录 watcher 自动刷新，无需重启；技能正文每次加载重读，改正文即时生效。
> 部署后须验证：目标 profile 的 agent preset 是否真的扫到了该技能根 —— `skill um` 报 unknown 即会话技能目录为空（Web/桌面组合下宿主层技能行被禁用、由 preset 挂载 `skill-filesystem`），此时按上表换根或改用 read 直读技能目录。
