# 安全审计（通用）

适用：CHANGELOG、Release Notes、公告、Commit 等任何对外输出与提交前扫描 —— 写入 / 提交 / 发布前执行。

## 0. 范围与豁免（先判范围，再扫描）

| 输出类型 | 内部路径 / 实现引用 | 处置 |
|---------|------------------|------|
| 对外发布物（Release Notes / 公告 / 公开 CHANGELOG） | 判 High | **Hard Block** — 改写为面向用户描述 |
| 内部提交（commit message / PR 描述） | 豁免 | 按 Low 处理；引用自身 `src/`、`core/`、`specs/` 属常规实践 |
| OSS 仓库自引用（开源项目引用自身路径） | 豁免 | 按 Low 处理；公开事实不构成泄露 |

- 扫描默认**全量**：禁止以「只是文档 / 只是脚本」为由跳过任何文件类型；`*.lock` / `*.sum` 仅在报告型仓库显式声明并留有理由后排除。

## 1. 敏感信息扫描（任意输出文本 <target>）

```text
grep -iE "password|secret|api[_-]?key|token|client[_-]?secret|BEGIN (RSA|OPENSSH|EC) PRIVATE KEY" <target>
grep -E "AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{36}|AIza[0-9A-Za-z_-]{35}" <target>
grep -oE "(^|[^0-9.])((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])" <target>   # internal IP 候选（八位组限 0–255）
grep -E "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}" <target>           # email（含公开联系方式）
grep -iE "https?://(localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)" <target>
grep -iE "/api/v[0-9]+/(internal|private|admin|dev|staging|debug)" <target> # internal API endpoint
grep -iE "(localhost|127\.0\.0\.1|\.local|\.internal|\.dev|staging|sandbox)" <target>  # internal hostname
grep -iE "(src/|lib/|app/|internal/|core/|services/|repositories/|utils/|helpers/|components/|hooks/|stores/|plugins/|connectors/|providers/|engines/|scenarios/|pipelines/|operations/)" <target>  # 实现引用（仅对外发布物，见 §0）
grep -iE "(table|database|schema|dao|repository|datasource|datastore|entity|model|migration)['\"]?:" <target>  # table/field names
grep -E "#[0-9]{3,}" <target>              # internal PR/issue numbers
grep -iE "[A-Z]{2,6}-[0-9]{3,}" <target>   # internal JIRA/task IDs
grep -iE "(\.env|config\.|application\.yml|application\.properties|settings\.json)" <target>  # config paths
```

- IP 正则八位组限 0–255，天然排除 `2026.11.30.1` 这类版本号；仍命中 `x.y.z.w` 且同行出现 `version` / `v1.x` → 判版本号，记误报样例，不计入 High。
- 实现引用扫描只对**对外发布物**执行（§0 豁免表）；对内部提交与 OSS 自引用不做阻断判定。

## 2. Commit 审计（提交前，Hard Block）

```text
git diff --cached | grep -iE "password|secret|api[_-]?key|token|BEGIN (RSA|OPENSSH|EC) PRIVATE KEY"
git grep -nE "(AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{36}|AIza[0-9A-Za-z_-]{35})"   # 默认全量（含文档）
git ls-files --cached | grep -E "\.env($|\.)"          # staged env files
git diff --cached --stat | grep -iE "\.(pem|key|p12|pfx|jks)$"
```

- 禁止用 `:!*.md` 之类路径通配排除文档：纯文档仓库同样承载密钥与内部信息。确需排除时只允许报告型仓库显式排除 `*.lock` / `*.sum`，并在审计记录里写明理由。

## 3. 严重度与处置

| 严重度 | 定义 | 处置 |
|---|---|---|
| Critical | 暴露密钥、密码、token | **Hard Block** — 移除并重扫 |
| High | 内部 API 端点、内部 IP、内部主机；对外发布物中的内部路径 / 实现引用 | **Hard Block** — 改写为面向用户描述 |
| Medium | 内部 Issue/PR 编号、JIRA ID | 替换为通用描述 |
| Low | 内部文件名/类名、email（含公开联系方式）、OSS 自引用路径 | 改写为面向用户描述；email 必须脱敏或改为示例（如 `user@example.com`） |

- 任一 Critical / High 命中 → **Hard Block：禁止提交/发布**，标记 `Fact` 并给出 `<文件>:<行>`
- Critical / High 必须解决；唯一例外 = 用户在确认面板显式豁免，且豁免证据（面板编号 + 选项 + 影响面）写入报告，禁止静默跳过
- 从暂存区移除相关文件；**密钥一旦进过远程必须轮换，删除历史不够**

## 4. 信任边界与输入（代码评审）

- [ ] 所有外部输入在边界校验（API 路由、表单处理）
- [ ] SQL/NoSQL 参数化，禁止字符串拼接
- [ ] 输出编码防 XSS（不 bypass 框架自动转义）
- [ ] SSRF：服务端 fetch 用户可控 URL → 协议+主机白名单、禁私有/回环 IP、禁重定向
- [ ] 文件上传：类型/大小限制，不信任扩展名
- [ ] 密码 bcrypt/scrypt/argon2（salt ≥ 12）
- [ ] Session cookie: `httpOnly` + `secure` + `sameSite`；登录端点限流
- [ ] 每个受保护端点检查权限；越权检查：用户只能访问自己的资源
- [ ] 依赖审计（npm audit 或等价）无 critical/high 可达漏洞；不可达/仅 dev → 标注降级处理
- [ ] 锁文件已提交（可复现安装）；新依赖审查：维护状态、postinstall 脚本、typosquat 风险
- [ ] LLM 输出视为不可信（不进 eval/SQL/innerHTML/shell）；密钥与跨租户数据不进 prompt；工具权限最小化；消费有上限

## 5. 输出格式

```text
[severity] <文件>:<行> — <问题> — <建议修复>
全部通过 → ✅ 审计通过，可进入人工确认流程（commit/push/release 的许可由 prohibitions 面板确认，审计不能替代面板）
存在阻断项 → ⛔ 审计未通过，禁止提交/发布
```
