# 项目记忆（L0 — .um.agents 规范）

## 目录结构
```
<projectRoot>/.um.agents/
├── constraints/               ← 入库（团队共享）
│   ├── hardcode-index.md      ← 硬编码语义索引
│   ├── project-rules.md       ← 项目规范/约束
│   └── capability-profile.md  ← 仅全团队共用同一宿主组合时才入库
├── memory/                    ← 本地，不 sync（gitignore）
│   ├── capability-profile.local.md ← 会话能力档案（槽位 → 原生工具 + 证据）
│   ├── artifact-decisions.local.md ← 产物迁移决策记忆（一行一决策，见 artifact-routing.md）
│   ├── decisions.local.md     ← 个人决策草稿
│   ├── gotchas.local.md       ← 已知陷阱
│   └── uma/                   ← uma 分析缓存（区域 wiki 页 + index + locks，协议见 uma-memory.md）
└── .gitignore                 ← 自包含：memory/ + *.local.md
```

## 硬编码语义索引（hardcode-index.md）
```
| 语义 | 当前值 | 短路径（文件:行） | 同步说明 |
| 项目版本号 | 1.2.3 | Cargo.toml:5 · docker-compose.yml:12 | 升级同步 2 处 |
| 服务端口 | 8080 | src/main.rs:21 · nginx.conf:8 | 修改需同步 |
```
- 发现「无法变量化的值」→ 立即登记（语义 + 短路径）
- 升级流程：官方源升级后 → 按索引短路径逐处同步 → 回写索引
- **索引不是版本权威源**，只是硬编码同步清单

## 分级规则
- `.local.md` 后缀 = 本地专属，永不 sync（全局 gitignore：`*.local.md`）
- 记忆域写入（`memory/` 与 `memory/uma/`）是记忆协议动作：按 D1 覆盖写（先 read）执行；`.um.agents/` 记忆域属门禁 E 豁免范围（见 `prohibitions.md` 门禁表 E 行），不按「无版本保护目标」处理
- 歧义/个人内容 → 优先 local；团队共识 → 升级到 constraints/（去 .local 后缀）
- constraints 入库前经人工确认（禁未经确认的团队级写入）

## 时间戳规范（防过期知识）
1. `.um.agents/` 下所有文档/记忆文件（constraints/ 与 memory/ 的全部 .md）文件头必须携带 `createdAt` / `updatedAt`，秒级精度
2. 取值只能来自实时时间锚点（见 base-constraints.md「时间与最新语义」）：实时互联网授时 → 本地时钟 → 均不可得则询问用户；禁止模型知识截止时间或猜测
3. 每次修改文件内容 → 同步更新 `updatedAt`；`createdAt` 恒为首次创建值，永不改写
4. 读取时比对 `updatedAt` 与本会话时间锚点：距今 > 90 天 → 内容视为可能过期，采信前先与用户确认（阈值可在 project-rules.md 覆盖）；本条只适用于 prose 记忆，能力档案 `capability-profile*.md` 只受 `capability-discovery.md` §5 失效条件约束

模板（置于文件第一行）：
<!--
createdAt: YYYY-MM-DD HH:mm:ss +08:00 (来源)
updatedAt: YYYY-MM-DD HH:mm:ss +08:00 (来源)
-->

## Agent 产物路由
- 未归档 agent 产物的识别/迁移/豁免规则见 [artifact-routing.md](artifact-routing.md)
- 决策记忆文件：`memory/artifact-decisions.local.md`（极轻量，一行一决策；行格式统一 4 字段 `pattern|action|date|note`，文件头时间戳按本节规范，模板见 `artifact-routing.md`）
