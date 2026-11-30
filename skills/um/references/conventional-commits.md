# Conventional Commits 与原子提交

> 命令约定：示例按 POSIX 书写；Windows/pwsh 用等价原生命令（读文件用 read 工具、列目录 Get-ChildItem、环境变量 Get-ChildItem Env:）——见 `capability-discovery.md` §0.1

## 1. 类型速查表

| 类型 | 用途 | 版本影响 |
|---|---|---|
| `feat` | 新功能 | MINOR |
| `fix` | 修复 bug | PATCH |
| `docs` | 仅文档 | 无（除非用户显式要求 patch） |
| `refactor` | 重构，行为不变 | PATCH |
| `perf` | 性能优化 | PATCH |
| `test` | 测试增改 | 无（除非用户显式要求 patch） |
| `build` | 构建系统 / 依赖 | 无（除非用户显式要求 patch） |
| `ci` | CI/CD 配置 | 无（除非用户显式要求 patch） |
| `chore` | 维护，无用户可见变化 | 无（除非用户显式要求 patch） |
| `revert` | 回滚提交 | PATCH |

> 版本影响只由 `feat`（MINOR）、`fix` / `refactor` / `perf` / `revert`（PATCH）、`BREAKING CHANGE`（MAJOR）决定；`docs` / `test` / `build` / `ci` / `chore` 默认不升级版本，与 `changelog.md` 的「省略」一致。

## 2. 格式

```text
<type>(<scope>): <description>

<body — 解释 WHY，按 72 字符换行>

<footer — BREAKING CHANGE: / Closes: #123 / Assisted-by: ...>
```

## 3. 原子拆分

- 变更 ≥ 3 个文件 → 拆成 ≥ 2 个提交，按模块 / 关注点拆分
- 最小提交数：`min_commits = max(2, ceil(files/3))`（3 文件时 = 2；每 3 个文件 1 个提交向上取整，下限 2）
- 测试与实现成对提交
- 每个提交只含一个逻辑变更

## 4. 消息语言

- 先用 `git log -30` 检测仓库提交消息的语言分布
- 默认英文；仓库以中文提交为主 → 使用中文
- 祈使句、小写开头、句末无句号

## 5. 必带

- `git commit --signoff`
- AI 生成提交加 footer：`Assisted-by: <Model> via <Host>`（Host 取会话能力档案的宿主名，禁止写死具体平台）

## 6. 示例

```text
feat(auth): add OAuth2 login support

Implements Google OAuth2 sign-in flow with credential refresh.

Closes: #123
Assisted-by: <Model> via <Host>
```

```text
git add <files>
git commit --signoff -F <commit-msg-file>
```

## 7. 安全检查

提交前按 [security-audit.md](security-audit.md) 执行 Commit 审计（Hard Block）。
