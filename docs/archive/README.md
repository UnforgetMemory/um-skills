# 归档（人类参考，不参与 agent 加载）

本目录存放**已退役、不再被 skill 加载**的内容，仅供人类查阅历史决策依据。

## adapters/（v0.6.0 归档，含 v0.5.1 后未提交实测）

原 `skills/um/adapters/{dsh,opencode,codex}/{tools,capabilities}.md`：

- **归档于**：v0.6.0（[ADR-006](../adr/ADR-006-capability-discovery-over-adapters.md)）
- **原因**：静态平台工具清单必然过期（ARCHITECTURE 已记 5 条「历史证据（2026-09-30 复核）」），
  已由 `skills/um/references/capability-discovery.md` 的运行时能力自探测取代
- **内容含未提交实测**：归档副本保留了 v0.5.1 之后未提交的 DSH 实测更新，
  供追溯当时的探测结论与命令
- **禁止**：任何 agent 规则引用本目录；能力结论一律以当前会话实测为准
