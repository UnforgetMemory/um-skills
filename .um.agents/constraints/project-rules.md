<!--
createdAt: 2026-08-29 18:25:32 +08:00 (本地时钟·回溯登记)
updatedAt: 2026-11-30 14:20:47 +08:00 (本地时钟)
-->
# 项目规范（um-skills 仓库自举）

## 本仓库定位
任意 agent 宿主可自适配的工程技能链路库（已实测 dsh / opencode / codex；能力一律会话内实测）。

## 架构约束
- skills/um/references/ = 平台无关规则层，单一事实来源，改一处生效（能力探测协议 = capability-discovery.md）
- 禁止新增平台适配层 / 平台工具清单：能力由 capability-discovery 会话内实测（ADR-006）；宿主识别指纹只允许出现在该文件 §6
- skills/um/SKILL.md = 入口路由（触发词 → 分册）；professions/*.md = 专业路由表（Phase → reference 映射），禁止内联大段规则
- 面向 agent 的文件（SKILL.md/professions/references）禁止面向人类写作；README/ARCHITECTURE 面向人类

## 维护纪律
- 新增规则：一律 references（平台相关能力走槽位映射，不新增清单）；只改 skills/um/ 内唯一副本，一处生效、无同步步骤
- 分发机制：伞形单技能 skills/um（ADR-003），canonical 即安装物，仓库内不存在第二份规则副本
- 新增专业：新建 professions/<name>.md 分册 + 入口路由表加一行
- 记忆分级：团队共识 → constraints/（入库）；个人/歧义 → memory/*.local.md（不 sync）
- 会话临时产物（commit 草稿、审查中间件等）统一写 `.um.agents/tmp/`（已 gitignore），禁止散落仓库根
- 改完规则/文档：仓库根跑 `node scripts/check-consistency.mjs`，exit 0 才算完成（覆盖链接/锚点/表格/围栏/禁词/版本/账本/树常量/部署副本）
