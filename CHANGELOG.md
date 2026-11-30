# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.6.0] - 2026-11-30

### Added

- **能力自探测协议（[ADR-006](docs/adr/ADR-006-capability-discovery-over-adapters.md)）**：新增 `references/capability-discovery.md`，取代「环境路由 + 平台适配层」——五条原则（原生优先 / 探测优先于清单 / 证据三态 / 挖潜只发现不动手 / 一次判全局）；侦察四步（上下文头 → 宿主指纹 → 槽位映射 → 缺口探测，含触发条件与 S4 分支）；17 个能力槽位矩阵（判定线索 → 原生优先 → 缺失兜底，含技能加载/规模编排/扩展管理）；宿主无关探测动作（含候选枚举与技能根优先级）；宿主未知流程（全面探索 → 单问用户 → 按名复探 → 终止条件 → 最小通用集）；会话能力档案（证据三态 + 限制三值）与失效条件；已知宿主识别指纹表（只记识别证据与复探切入点，不记能力清单）
- **能力档案记忆位**：`.um.agents/memory/capability-profile.local.md`（可选落盘，不 sync）
- **规则库自检脚本**：`scripts/check-consistency.mjs`（零依赖，不随技能安装）——8 项检查：相对链接 + 锚点、表格列数、代码围栏、禁词（平台专有工具名/旧层名/矛盾确认措辞）、版本三处同值、Token 账本与实测比对、树常量（42 文件 / L0=7 / L2=29）、部署副本逐字漂移；`node scripts/check-consistency.mjs` exit 0 = 全绿
- **自检脚本硬化**：字符数按 LF 归一化口径统计（与工作区行尾无关）、符号链接跳过（防环）、缺失输入降级为 `FAIL inputs` 而非崩溃、锚点 slug 支持标题内链接/强调；负向用例 9/9 验证（基线绿 + 8 类故障可检出）

### Changed

- 入口与五分册前置路由：`read references/environment-routing.md → adapters/<env>/tools.md` 改为 `read references/capability-discovery.md`（会话内一次建立能力档案，原生优先）
- 确认通道去平台化：`prohibitions.md` 人工确认协议改按能力档案「交互确认」槽位选择（有结构化提问工具就用，无则文本编号选项）
- 团队编排与下探分派：`subagent-orchestration.md` 指向「团队与任务板」槽位实测，subagent 携带能力档案摘要替代 adapter；补「持久团队须用户显式要求」「并行写域不重叠」纪律
- 架构由四层收敛为三层（L0 规则 / L1 编排 / L2 流程）；README / README.en / ARCHITECTURE 同步为「任意宿主能力自探测」，ARCHITECTURE「环境适配基线」改为「历史证据（2026-09-30 复核，v0.5.1 后未发布）」，不再维护平台事实基线
- 项目规范：禁止新增平台适配层与平台工具清单；宿主识别指纹仅限 `capability-discovery.md` §6
- **ADR 状态链补注**：ADR-003 的部署/布局面与 ADR-004 的 L0/L3 引用标注被 ADR-006 取代（历史正文保持不可变）
- **记忆域门禁澄清**：`project-memory.md` 明确记忆域写入（`memory/`、`memory/uma/`）按 D1 覆盖写执行，不适用门禁 E 的源码判定
- **规则措辞去平台化**：`artifact-routing.md` 新增 `.<tool>/` 工具运行时目录豁免；路由表「环境命令 / 环境工具」统一为「命令 / 原生工具」
- **全仓审查（umreview all）修复**：六组并行审查（78 条发现 / 45 项必须修复 / 3 项 Critical）全部收口——
  - 门禁重构：B/C 仅在 commit/push/release 前生效；D 只管 root 与工作区边界；E 独占「无版本保护」并走 E 决策流；删除「任一门禁失败 → 是否继续」的一刀切绕过
  - 确认通道：prohibitions #2/#6 与 decision-panel 统一为「确认通道返回 = 唯一有效确认（结构化面板优先，无则文本编号）」
  - 规则库验证：`testing-strategy.md` 新增「规则库 / 文档类变更验证」五检；`review-axes.md` 新增「规则文档轴」；`review-test-coverage.md` 补无测试基础设施 N/A 分支；umpp/umcommit/umreview/umrelease 门禁补「无构建体系 → N/A + 静态校验」
  - 安全审计：删除 `:!*.md` 文档排除（纯文档仓库不再漏扫）、内部路径曝光仅限对外发布物、Critical/High 豁免须面板确认并留痕
  - 审查宪章：规则文档「引用图溯源」与重审范围/终止判据、输出格式统一为 severity + 四要素、分层约束改为项目声明
  - 版本/发布/CI：版本源补「最近 git tag」第 7 级、CalVer 点号链（禁 `+`）、tag 正则单一来源、发布前先 push tag、CI 工具缺失三分支与统一输出字段、命令约定（POSIX 示例 + Windows 等价原生命令）
  - 记忆与产物：记忆格式统一 `pattern|action|date|note` + 文件头时间戳；`.<tool>/` 豁免限定 runtime/config 且必须已 gitignore
  - 架构与文档：store 不再直连 provider、Provider 改「外部服务集成层」、测试金字塔单调化、ADR 模板补日期与 Supersedes、README TOC 锚点与链接标签修正、Token 账本按字符实测重算

### Removed

- `skills/um/adapters/{dsh,opencode,codex}/{tools,capabilities}.md`（6 份静态平台清单，归档至 `docs/archive/adapters/`，含未提交的 DSH 实测更新）
- `skills/um/references/environment-routing.md`（三阶环境路由）

### Fixed

- 消除「清单过期 → 调不存在的工具」结构性风险（2026-09-30 复核已记录 5 条旧断言失效）

## [0.5.1] - 2026-09-08

### Added

- **提问约束（生成提问前 · 路由分支）**：`base-constraints.md` 新增 L0 提问纪律——分类先行（静态/独立问题集一次多问；动态分支问题链分批多轮；存疑按动态处理）；动态分支采取分批提前思考链路，禁止一刀切全量提问，每批只问决定下一分支的最少问题；单问 content 简要精炼明了、禁止单问长文本，必要长问题切分为承接逻辑的子问题；人工确认协议「内容先展示」不因本条缩减
- **决策面板动态分支例外**：`decision-panel.md`「禁止分轮」限定为静态/独立决策集，动态分支问题链分批多轮并与 `base-constraints.md`「提问约束」互引

### Changed

- `ARCHITECTURE.md`：设计原则与决策面板机制补动态分支例外；L0 规则量实测更新（7 文件 / 11,124 字符，token 估算 5,500–11,100）

## [0.5.0] - 2026-09-06

### Added

- **人工确认协议（commit/push/release）**：`prohibitions.md` 新增协议八条——内容先展示、面板确认机制、单次效力默认（每次确认仅覆盖当次内容与当次执行，内容变更或新一轮须重新确认）、会话级允许可选豁免（仅豁免确认项、范围沿用授权当轮选项禁扩大、可随时撤销）、禁止推定、平台审批非替代品、条件执行、证据记录
- **确认效力硬前置**：`decision-panel.md` 面板选项返回 = 唯一有效确认，未返回 → 对应执行 Phase BLOCKED；确认面板附带效力选项「仅本次 / 本会话允许」；确认记录（面板编号 + 选项 + 效力层级）写入分册报告
- **入口约束前置**：`SKILL.md` 公共前置三步加载 `prohibitions.md`；L0 禁令/门禁不随 L/M/H 档位裁剪（`context-adaptation.md`）
- **执行分册确认门禁**：umcommit 新增 Q4 确认效力，commit/push 当轮硬前置；umrelease Q1+Q2+Q3 一次交互前置至 P4，tag 创建与发布以面板选项为硬前置，验证门禁按效力分支
- **subagent 禁令内联**：下探分派指令强制内联「禁止自动 commit/push/release」

### Changed

- 禁令 #11–13 措辞统一为「必须（显式）人工确认」（含 tag 创建）；禁令编号去重为全局连续 1–20
- 五分册前置路由统一加载 `prohibitions.md`（uma 补漏）；执行分册硬性纪律拆分（确认硬前置 + 效力语义）
- 三环境 adapter 确认通道与协议对齐（dsh 审批禁用时 `ask_user_question` 为唯一确认通道）
- `ARCHITECTURE.md`：L0 列表补 `prohibitions.md`、L0 规则量实测更新（7 文件 / 9,676 字符）、决策面板机制与效力层级同步

## [0.4.1] - 2026-09-05

### Added

- **前置安全门禁 E（无版本保护目标）**：`prohibitions.md` 门禁表新增 E 行与决策流——操作目标不在任何版本管理（git/svn/hg）内时禁止自动修改，报告并等待用户方案决定；用户决定继续 → 追加备份决策（直接改 / 临时本地备份）后执行；判定前先排查部署/同步副本误判（修改落到源仓库再同步副本）；门禁 A 行互引
- **代码规模自律提醒**：`base-constraints.md` 新增提醒——软性警示线单文件 ~300 行 / 单函数 ~50 行（仅自查参考，非硬性阈值），膨胀时优先按真实职责拆分，判据 = 职责单一与后续读取/分析成本，禁止一刀切式行数要求

### Changed

- 四分册前置路由与 `destructive-ops-gates.md`、dsh adapter 的门禁描述同步 A-D → A-E
- `ADR-003` Status 标注部署面被 ADR-005 修订（决策链互引）

### Removed

- **`deploy.ps1`**（ADR-005）：部署收敛为 `npx skills add unforgetmemory/um-skills` 或手工复制 `skills/um` 至目标技能目录；DSH 部署路径文档更新为 `~/.agents/skills/`；v0.1.x 旧布局残留提示改由 ARCHITECTURE.md 承担

## [0.4.0] - 2026-09-05

### Added

- **uma 只读分析专业（umanalyze）**：新增 `professions/uma.md`——结构地图/区域深潜/链路追踪/引用点/重构分析/跨语言启发六类只读分析（U0–U5 管线），不写代码不产计划，结论可移交 umpp/umreview；umpp/umreview 链路位置回指 uma（移交物 = uma 报告 + 记忆页路径，不自动接力）
- **区域 wiki 记忆协议（八爪鱼）**：新增 `references/uma-memory.md`——`.um.agents/memory/uma/` 区域页 + index + locks；gitRef 变更感知的按需刷新（FRESH 零写入 / STALE 重析 / MISSING 新建）；三级信任模型（Live/Snapshot/Advice，答案证据永远来自当次 read，不宣称「实时」）；区域写锁防多 agent 并发写
- **uma 分析方法**：新增 `references/uma-methods.md`——六类分析路由、只读事实采集、Fact/Assumption/Decision 标记、跨语言启发
- **ADR-004**：记录 uma 专业与记忆协议决策（记忆 = 先验而非真相源；gitRef 漂移检测 + 时间戳双轨失效）

### Changed

- 入口 `SKILL.md`：路由表 +1 行（`uma`/`umanalyze` 触发词）、description/whenToUse 增补、冲突裁决规则（意图同时命中多行 → 表序靠前优先，不确定询问用户）
- `project-memory.md`：记忆目录树增补 `memory/uma/`；产物迁移决策记忆预登记 uma 缓存 skip
- 人类文档同步：`README.md`/`README.en.md` 五专业表、uma 记忆八爪鱼机制与 ADR-004 链接；`ARCHITECTURE.md` 五专业分层与布局树

## [0.3.0] - 2026-08-31

### Added

- **破坏性操作门禁 D0-D3**：新增 `destructive-ops-gates.md` 分级门禁——D0 可重新生成产物白名单（node_modules、构建产物、缓存、测试产物等）免逐项确认；D1 覆盖写须 read 原文+意图确认；D2 文件删除须清单+确认+恢复点；D3 目录递归删除/未跟踪文件/git 破坏命令须全量清单+可恢复性声明+显式确认
- **工作区外（OOB）操作流**：默认权限确认；确认请求附充分简洁理由 + 可恢复性提示（未跟踪/无备份明示「无可恢复」）；git 方案仅推荐给 git 跟踪的单文件/小体积目录
- **恢复点与 git 恢复手册**：新增 `recovery-points.md`——R1 哈希锚点 / R2 stash 快照 / R3 未跟踪文件备份，附 restore/reflog/checkout 恢复命令表
- **前置安全门禁 A-D**：`prohibitions.md` 门禁升级——A 门禁要求唯一识别 root project（嵌套 git 判定四步法，识别不出禁止乱操作）；新增 D 门禁版本管理强制（除读取外一切操作作用于版本管理体系内，无则提问警告）
- **deploy.ps1 部署门禁**：旧部署改名备份为恢复点，覆盖前交互确认，旧恢复点存在即中止
- **护栏提示**：dsh adapter 注明审批 never + danger-full-access 时 skill 门禁为唯一防线

### Changed

- 四分册前置路由统一接入 `prohibitions.md` 必读；umpp/umcommit/umrelease 在首个文件修改前挂接 destructive-ops-gates + recovery-points；umreview P6 清洁行同步挂接
- `review-cleanup.md` 补白名单交叉引用；umpp P2 补 research-and-adr；umrelease P2 补 release-notes（孤儿引用修复）

## [0.2.2] - 2026-08-29

### Fixed

- **umreview 禁令清单孤儿引用** — `prohibitions.md` 从未被任何路由表加载，禁令（前置安全门禁 A/B/C、#6 截断溯源、#10 审查中修改不重审等）长期空转：接入 umreview 前置路由为必读约束（与 base-constraints 同级），P7 私货扫描同步按禁令清单拦截违规

## [0.2.1] - 2026-08-29

### Added

- **时间锚点语义**：`base-constraints.md` 新增「时间与最新语义」——「最新/当前」指实时时间（实时互联网授时 → 本地时钟 → 询问用户），禁止当作模型知识截止时间；锚点只进会话记忆，新会话重新确认
- **.um.agents 时间戳规范**：`project-memory.md` 要求 constraints/ 与 memory/ 全部 .md 文件头带秒级 `createdAt`/`updatedAt`（实时锚点取值）；修改同步 `updatedAt`；读取时 > 90 天视为可能过期须确认
- **缓存稳定扩展**：动态频繁的值在指令与 reference 只存权威获取源（URL/工具），不存值本身，防 KV Cache 失效
- **umreview 重审闭环**：审查中任何修改 → 修改点重新完整审查，直至一轮零修改或人工确认
- **umreview 全深度双向溯源**：改动点向上追至调用入口/数据源、向下追至调用叶子/最终输出，无论层级深浅禁止截断；新发现受影响文件递归纳入；`review-constitution.md` 接入 P1 路由

### Changed

- `prohibitions.md`: 新增 #6（截断溯源）与 #10（审查中修改不重审），编号整体顺移为 11–19
- `.um.agents/` 现有文档补齐秒级时间戳 meta（回溯登记）
- `.gitignore` / `project-rules.md`: 根级 `.umc-*` 等临时文件模式合并为 `.um.agents/tmp/` 目录级忽略

## [0.2.0] - 2026-08-24

### Fixed

- **skills 安装丢失共享层** — vercel-labs/skills 只复制技能自身目录（缺 `name`/`description` frontmatter 的目录被跳过），根级共享层从不参与安装，导致技能路由表 `../` 引用悬空、reference 无法溯源：
  - 采用**伞形单技能**方案：唯一技能目录 `skills/um/` 内含入口路由（触发词 → 专业分册）、四专业分册 `professions/*.md`、以及 `references/` 与 `adapters/` 的**全仓唯一副本**——canonical 即安装物，整库或单技能安装均完整可溯源
  - 零复制零漂移：无生成器、无同步门禁；编辑直接发生在 `skills/um/` 内，一处生效
  - 决策演进：安装桩（ADR-001）→ 每技能 vendor（ADR-002）→ 伞形收敛（[ADR-003](docs/adr/ADR-003-umbrella-single-skill.md)）；ADR-001/002 已标记 Superseded

### Changed

- **仓库布局收敛**：根级 `core/`、`adapters/` 与四个独立技能目录取消，统一迁入 `skills/um/`；常驻 skill summary 由 4 条降为 1 条，references 分层懒加载不变
- `ARCHITECTURE.md`: 新增「仓库布局与伞形单技能」，重写路径约定 / 维护指南 / 部署
- `README.md` / `README.en.md`: 快速开始以 skills 安装器为推荐方式，专业文档指向 `professions/` 分册
- `deploy.ps1`: 部署唯一目录 `skills/um`；检测目标机 v0.1.x 旧布局残留仅提示不删除
- `.um.agents/constraints/project-rules.md`: 架构约束与维护纪律改为 um 单一事实源模型

## [0.1.2] - 2026-08-14

### Fixed

- **4 个 SKILL.md 引用路径修复** — DSH 部署后 `core/references/` 与 `adapters/` 为技能目录的兄弟目录，路径必须加 `../` 前缀（`../core/references/xxx.md` / `../adapters/<env>/tools.md`），否则按技能基目录解析会指向不存在的文件：
  - umpp/SKILL.md、umcommit/SKILL.md、umrelease/SKILL.md、umreview/SKILL.md
- 统一文本内裸名引用为完整路径（`decision-panel.md`、`subagent-orchestration.md` → `../core/references/...`）

### Added

- `deploy.ps1` 一键部署脚本（复制 core/adapters/4 技能到 `~/.dsh/skills/`）
- Professional README with logo, badges, Ko-fi donation button, and table of contents
- English README (README.en.md) with language switch
- VERSION file for formal version source (0.1.1)

### Changed

- `ARCHITECTURE.md`: 新增「路径约定」章节（部署后目录结构 + `../` 前缀要求），更新部署命令
- `.um.agents/constraints/hardcode-index.md`: sync version pointer to VERSION

## [0.1.0] - 2026-08-14

### Added

- **v6 架构重构** — 多环境（DSH / OpenCode / Codex）可路由的工程技能链路库：
  - **四层架构**：L0 基础约束（6 文件）→ L1 专业编排（4 个 SKILL.md 路由表）→ L2 流程规则（25 个细分文件）→ L3 环境工具（3 环境 × 2 文件）
  - **环境路由**：system prompt 特征 → 工具签名 → 询问 + 记忆（`.um.agents/memory/environment.local.md`）
  - **决策面板**：一次多问（ask_user_question GUI 弹窗），版本选项智能适配（SemVer/CalVer/自定义），CalVer 链 `YYYY.MM.DD[.HHMM[.NN]]`
  - **上下文自适应**：L/M/H 档位 + 波次迭代收缩模式（步骤完整性优先）
  - **Subagent 编排**：决策树（可并行/环境支持/边界清晰）+ 生命周期管控 + 下探分派（只带自己的 reference）
  - **项目记忆**：`.um.agents/` 硬编码语义索引（`语义 | 值 | 短路径 | 同步说明`），解决升级版本漏硬编码；local 不 sync（`*.local.md`）
  - **缓存稳定**：指令文本零动态值，KV Cache 前缀稳定
  - **面向 Agent**：SKILL.md/references 浓缩指令化；**面向人类**：README/ARCHITECTURE 解释文档分离

### Changed

- **umpp** — 从 207 行全量指令 → 65 行路由表（链路位置/前置路由/档位/Phase 表）
- **umcommit** — 从 98 行 → 78 行路由表；三轮提问 → 一次决策面板；版本源官方优先 + 硬编码索引联动
- **umrelease** — 从 94 行 → 77 行路由表；CalVer 时间版本链；CI 门禁按项目栈选 1 个 ci-*.md
- **umreview** — 从 139 行 → 76 行路由表；核磁共振式审查（逐文件证据矩阵 + 私货扫描）

### Removed

- 旧 references 目录（umpp/umcommit/umrelease/umreview/references）— 内容迁移至 core/references/
- OpenCode 专属工具引用（aft_*/ctx_*/lsp_diagnostics）— 由 adapters/ 按环境路由替代

## [Unreleased]（历史条目）

### Added

- **umpp skill v2.2.0** — modern KMP/Kotlin multi-modal architecture reference:
  - Seven-layer architecture: app / feature / store / scenario / provider / engine / libraries
  - Unidirectional dependency rules with common violation patterns
  - KMP multi-platform specifics: `expect`/`actual` strategy, compile target distribution, library ecosystem
  - Architecture health metrics, degradation signals, and optimization checklist
  - Cross-reference mapping to existing umpp component roles
- **umpp skill v2.1.0** — pre-flight safety gate constraint for unconfigured directories:
  - Mandatory A/B/C safety gates before ANY modification/deletion: git repository existence (`git rev-parse --is-inside-work-tree`) → remote configured (`git remote`) → commit identity set (`user.name` / `user.email`)
  - Any modification/deletion is blocked when a gate is unmet, with a Chinese-language prompt and explicit user permission required before continuing
  - Updated `references/prohibitions.md` with the new Safety Gates category (A/B/C gate table + ordering rules)
- **umrelease skill** — automated GitHub Release publishing pipeline:
  - CI dry-run gate: runs release build + test WITHOUT publishing, iterates until success before any tag/release
  - Professional, concise English Release Notes generation via changelog-automation and conventional-commits
  - Release Notes security audit: blocks internal API endpoints, implementation details, secrets, internal IPs, and private references from public release notes
  - Version detection (package.json / pyproject.toml / Cargo.toml / build.gradle / pubspec.yaml / VERSION / git tag) with SemVer tag generation
  - `gh release create` publishing with support for assets, prerelease, draft, and target branch
  - Manual confirmation gates: version confirmation before tagging, Release Notes review before publishing
  - Hard rules: CI dry-run must pass before any tag; release notes shown for manual review before publishing; zero internal details exposed
- **README**: skills table entry for the umrelease skill
- **umreview skill** — automated pre-merge code review and hygiene pipeline:
  - Multi-axis code review (correctness / readability / architecture / security / performance) with severity-labeled findings (`Critical:` / `Nit:` / `Optional:` / `FYI`)
  - Necessary concise English comments (WHY-only, no noise, no commented-out code)
  - Security audit with secrets scanning (`git diff` / `git grep` key-prefix patterns), trust boundaries, SSRF, and dependency audit
  - Comprehensive `.gitignore` coverage audit for non-source artifacts — directory-level rules preferred, verified via `git status --ignored` and `git check-ignore -v`
  - Required test coverage assessment with RED → GREEN → SURFACE discipline
  - Cleanup of outdated tests (list first, human-confirmed deletion only), leftover test processes, and build artifacts
  - Hard rule: never auto-commit or push — every change is left uncommitted for manual review
- **README**: skills table entry for the umreview skill
- **umcommit skill** — automated CHANGELOG / commit / push pipeline:
  - Security-audited CHANGELOG generation via `changelog-automation` (Keep a Changelog classification mapping + versioned release flow)
  - Security-audited conventional commit messages via `conventional-commits` (atomic commit groups, `--signoff`, AI-attribution footer)
  - Dual security audit via `security-and-hardening`: CHANGELOG text scan + staged diff/message scan with Critical/High Hard Block
  - Version detection (package.json / pyproject.toml / Cargo.toml / build.gradle / pubspec.yaml / VERSION) with mandatory major/minor/patch upgrade question and computed target version
  - Hard rules: commit content always shown for confirmation first; push only after explicit user approval
- **README**: skills table entry for the umcommit skill
