# CI Dry-Run：Python

> 命令约定：示例按 POSIX 书写；Windows/pwsh 用等价原生命令（读文件用 read 工具、列目录 Get-ChildItem、环境变量 Get-ChildItem Env:）——见 `capability-discovery.md` §0.1

## 原则

**创建 tag 或发布之前，必须完整运行一次构建与测试，且不执行任何发布操作。** 门禁：exit 0 + 产物存在。

## 命令

```text
# build
python -m build
# verify artifacts
ls -la dist/*.tar.gz dist/*.whl

# test
pytest

# type-check
basedpyright .

# dependency audit
pip-audit          # install via pip install pip-audit; alternative: safety check
```

## 产物验证

| 产物 | 验证 |
|---|---|
| Python wheel | `dist/*.whl`（及 `dist/*.tar.gz`）实际存在 |

## 失败处理

- 任一门禁失败 → 修复后重试（最多 3 次）；任何失败路径必须显式阻断发布
- 3 次仍失败 → 终止，release **BLOCKED**

## 工具缺失与离线（三分支）

| 情形 | 处置 |
|---|---|
| 工具已装且有网 | 正常执行，结果进输出模板 |
| 未装（`build` / `basedpyright` / `pip-audit`）、离线 | 记 `delegated`：该项标「未执行（delegated）」，交由 `security-audit.md` 兜底，不阻断 |
| 构建/测试设施缺失（python/pip 不可用、`python -m build` 失败） | **BLOCKED**：无法验证产物，禁止继续发布 |

## 输出格式

```text
## CI Dry-Run 结果
构建: ✅ (exit 0)
测试: ✅ (全部通过)
静态检查: ✅ basedpyright (exit 0)   # 未装 → N/A
安全审计: ✅ pip-audit 0 漏洞   # 未装/离线 → delegated
产物: ✅ dist/app-1.2.3-py3-none-any.whl
状态: ✅ DRY-RUN PASSED — 可继续发布
```
