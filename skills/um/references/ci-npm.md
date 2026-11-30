# CI Dry-Run：Node.js / TypeScript

> 命令约定：示例按 POSIX 书写；Windows/pwsh 用等价原生命令（读文件用 read 工具、列目录 Get-ChildItem、环境变量 Get-ChildItem Env:）——见 `capability-discovery.md` §0.1

## 原则

**创建 tag 或发布之前，必须完整运行一次构建与测试，且不执行任何发布操作。** 门禁：exit 0 + 产物存在。

## 命令

```text
# build
npm run build              # or npm run dist
# verify artifacts
ls -la dist/               # ensure dist/ is not empty

# type-check (only if tsconfig.json exists; pure JS projects: N/A)
npx tsc --noEmit

# test
npm test

# security audit
npm audit --audit-level=high

# dry-run pack (optional; verify npm artifact contents)
npm pack --dry-run
```

## 产物验证

| 产物 | 验证 |
|---|---|
| npm package | `dist/`、`lib/`、`build/` 实际存在且非空；`npm pack --dry-run` 列出的 tarball 内容正确 |

## 失败处理

- 任一门禁失败 → 修复后重试（最多 3 次）；任何失败路径必须显式阻断发布
- 3 次仍失败 → 终止，release **BLOCKED**

## 工具缺失与离线（三分支）

| 情形 | 处置 |
|---|---|
| 工具已装且有网 | 正常执行，结果进输出模板 |
| 未装 / 离线（`npm audit` 需网络，`tsc` 无 `tsconfig.json`） | 记 `delegated`：该项标「未执行（delegated）」，交由 `security-audit.md` 兜底，不阻断 |
| 构建/测试设施缺失（node/npm 不可用、`npm run build` 无脚本） | **BLOCKED**：无法验证产物，禁止继续发布 |

## 输出格式

```text
## CI Dry-Run 结果
构建: ✅ (exit 0)
测试: ✅ (15/15 passed)
静态检查: ✅ tsc --noEmit (exit 0)     # 无 tsconfig.json → N/A
安全审计: ✅ npm audit 0 critical / 0 high   # 离线 → delegated
产物: ✅ dist/ 非空 (app.bundle.js 2.3MB)；npm pack --dry-run 内容正确
状态: ✅ DRY-RUN PASSED — 可继续发布
```
