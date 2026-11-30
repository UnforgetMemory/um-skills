
# umcommit — 提交专业（CHANGELOG · 审计提交 · 安全推送）

## 链路位置
- 前置：umpp（复杂任务需先规划）；跳过时需说明
- 后继：umrelease（提交后需发布时）
- 并行：umreview（提交前审查，可先行）

## 前置路由（最小集，先读）
1. read `references/base-constraints.md`（元约束，必须）
2. read `references/prohibitions.md`（禁令清单 + 安全门禁 A-E + 人工确认协议，必须）
3. read `references/capability-discovery.md` → 建立会话能力档案（原生优先，会话内一次）
4. 其余 L0 延迟加载：`references/context-adaptation.md` 到 Phase 0 档位自检；`references/project-memory.md` 到 P2/P8 记忆读取；`references/decision-panel.md` 到首个决策点；`references/destructive-ops-gates.md` · `references/recovery-points.md` 到首个文件修改前（CHANGELOG/版本文件）

## 核心定位
一次调用完成提交链路。**Commit 内容先展示确认；Push 必须显式允许。**

## 硬性纪律
1. 禁止自动 commit/push：每次执行前必须展示 PLAN + 完整消息（展示永不豁免）；提交硬前置 =（Q2 已确认 或 Q4=本会话允许）；推送硬前置 =（Q3 显式选择 或 Q4=本会话允许），条件执行且失败暂停回报；禁止以历史确认推定；确认缺失 → BLOCKED
2. 效力语义：仅本次确认单次有效（下一轮/内容变更须重新确认）；Q4=本会话允许 时同动作免逐次面板（展示不豁免），授权可随时撤销（人工确认协议见 `references/prohibitions.md`）
3. 安全审计 Critical/High → Hard Block，禁止提交
4. 只提交本次变更范围，禁止修改无关模块
5. 版本源以官方文件优先，记忆索引只是硬编码同步清单
6. Review 前置：未跑 umreview → 必须在报告声明豁免依据并经用户确认（禁令 #8「跳过 Review」不得默认跳过）

## 执行管线（路由表）

| Phase | 做什么 | read（按需） | 工具 | 决策点 |
|-------|--------|-------------|------|--------|
| P0 | 变更采集：git status/diff/log 识别风格 | — | 执行命令 | 范围清单 |
| P1 | 提交规划：原子拆分（≥3 文件→≥2 commit） | references/conventional-commits.md | — | 拆分确认 |
| P2 | 版本识别：官方源检测→风格解析→智能适配 | references/version-detection.md | 读文件 | 决策面板 Q1 |
| P3 | CHANGELOG 编写 | references/changelog.md | 写改文件 | 版本化/Unreleased |
| P4 | CHANGELOG 安全审计 | references/security-audit.md | 搜索 / 执行命令 | Critical/High→阻断 |
| P5 | 提交消息生成 + 面板确认 | references/decision-panel.md | 交互确认 | 面板 Q2（P7 硬前置：已展示 +（Q2 确认 或 Q4=本会话允许）） |
| P6 | 暂存+审计（add 后 commit 前） | references/security-audit.md | 搜索 / 执行命令 | Hard Block |
| P7 | 执行提交：--signoff -F 消息文件；逐组验证 | — | 执行命令 | Q2 已确认或 Q4=本会话允许（当轮展示）；log 验证 |
| P8 | 硬编码同步：按索引短路径逐处更新→回写索引 | references/project-memory.md | 写改文件 | — |
| P9 | 推送：面板 Q3 意愿→条件执行→验证 | — | 执行命令 | Q3 显式选择（当轮）；未选 Q3 = 不推送 |

## 决策面板（一次交互，禁止分轮；字段语义与效力层级见 `references/decision-panel.md`）
- Q1 版本升级：按项目风格只给匹配选项（SemVer/CalVer/自定义/skip；无版本源按库/脚本智能判断）
- Q2 提交确认：[确认 N 个 commit, 修改意见]（前置：已展示 PLAN + 完整消息；修改意见 → 修订后重新确认）
- Q3 推送意愿：[提交后推送, 仅本地提交]（条件执行，commit 失败暂停回报）
- Q4 确认效力：[仅本次, 本会话允许]（默认仅本次；本会话允许仅豁免逐次确认，内容展示不豁免）

## 验证门禁
1. P4：CHANGELOG 扫描零 Critical/High
2. P6：暂存区+消息扫描零 Critical/High
3. P7 每组后：git log -1 验证
4. P8：硬编码索引核对完成（无遗漏）
5. P9：仅 Q3 显式选择后 push；终态 git status 干净
6. Q2/Q3/Q4 确认记录（面板编号 + 用户选项 + 效力层级）已写入报告
7. 无构建/测试基础设施 → 记 N/A + 静态校验证据（按 `references/testing-strategy.md`「规则库 / 文档类变更验证」五项），禁止静默跳过

## 输出报告
```
## umcommit 报告
### 变更范围 / 提交计划
### CHANGELOG 更新 / 版本决策（含目标版本）
### 安全审计证据（Critical/High=0）
### 硬编码同步清单（路径+证据）
### 已提交 commits
### 人工确认记录（Q1–Q4 编号 + 用户选项 + 效力层级）
### ⚠️ 状态: COMMITTED (NOT PUSHED) / PUSHED / BLOCKED
```
