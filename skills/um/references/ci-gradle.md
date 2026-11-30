# CI Dry-Run：Kotlin / Android (Gradle)

> 命令约定：示例按 POSIX 书写；Windows/pwsh 用等价原生命令（读文件用 read 工具、列目录 Get-ChildItem、环境变量 Get-ChildItem Env:）——见 `capability-discovery.md` §0.1

## 原则

**创建 tag 或发布之前，必须完整运行一次构建与测试，且不执行任何发布操作。** 门禁：exit 0 + 产物存在。

## 命令

```text
# build release artifacts (Windows: .\gradlew.bat)
./gradlew assembleRelease

# verify artifacts
ls -la app/build/outputs/apk/release/*.apk

# test
./gradlew testReleaseUnitTest

# lint
./gradlew lintRelease

# vulnerability audit (OWASP plugin; when unconfigured, delegate to security-audit.md)
./gradlew dependencyCheckAnalyze    # if plugin not configured: skip and mark delegated
```

## 产物验证

| 产物 | 验证 |
|---|---|
| Android APK | `**/build/outputs/apk/release/*.apk` 实际存在 |

## 失败处理

- 任一门禁失败 → 修复后重试（最多 3 次）；任何失败路径必须显式阻断发布
- 3 次仍失败 → 终止，release **BLOCKED**

## 工具缺失与离线（三分支）

| 情形 | 处置 |
|---|---|
| 工具已装且有网 | 正常执行，结果进输出模板 |
| 未装 / 未配置（`dependencyCheck` 插件未配置）、离线 | 记 `delegated`：该项标「未执行（delegated）」，交由 `security-audit.md` 兜底，不阻断 |
| 构建/测试设施缺失（gradlew/JDK/SDK 不可用、`assembleRelease` 失败） | **BLOCKED**：无法验证产物，禁止继续发布 |

## 输出格式

```text
## CI Dry-Run 结果
构建: ✅ (exit 0)
测试: ✅ (全部通过)
静态检查: ✅ lintRelease (exit 0)
安全审计: ✅ dependencyCheckAnalyze 0 漏洞（或委托 security-audit.md）
产物: ✅ app/build/outputs/apk/release/app-v1.2.3.apk (x.x MB)
状态: ✅ DRY-RUN PASSED — 可继续发布
```
