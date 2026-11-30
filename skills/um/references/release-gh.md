# gh Release 工作流

> 命令约定：示例按 POSIX 书写；Windows/pwsh 用等价原生命令（读文件用 read 工具、列目录 Get-ChildItem、环境变量 Get-ChildItem Env:）——见 `capability-discovery.md` §0.1

前置门禁：发布前必须通过对应栈的 CI dry-run（见 ci-*.md）与安全审计（见 security-audit.md）。

## 1. Tag 创建与验证

基于版本检测结果生成 SemVer tag（格式规则见 version-tag.md）：

```text
# validate tag format (single source of truth: version-tag.md §1; forbid +build metadata)
# SemVer branch below; CalVer projects use the CalVer branch in version-tag.md §1
TAG="v${VERSION}"          # e.g. v1.2.3
echo "${TAG}" | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$' || exit 1

# fail if tag already exists (exact ref check; prevent overwrite)
git rev-parse -q --verify "refs/tags/${TAG}" >/dev/null && echo "EXISTS: tag ${TAG} already exists" && exit 1

# create from current HEAD or a specific commit
git tag "${TAG}"
git tag "${TAG}" <commit-hash>

# push to remote (gh release targets the remote tag; local-only tags are not enough)
git push origin "${TAG}"

# verify: resolves for any commit (do NOT use --points-at HEAD for non-HEAD tags)
git rev-parse "${TAG}"        # outputs the commit hash the tag points to
git tag -l "${TAG}"           # list the tag
```

## 2. gh release create

```text
# standard release (tag created and pushed in section 1; notes pre-generated and audited)
gh release create "${TAG}" \
  --title "${TITLE}" \
  --notes-file release-notes.md

# prerelease
gh release create "${TAG}" \
  --title "${TITLE}" --notes-file release-notes.md --prerelease

# draft (not public)
gh release create "${TAG}" \
  --title "${TITLE}" --notes-file release-notes.md --draft

# with asset upload
gh release create "${TAG}" \
  --title "${TITLE}" --notes-file release-notes.md \
  ./dist/*.tar.gz ./dist/*.zip

# variant: only when the tag does NOT exist yet and gh should create it
gh release create "${TAG}" \
  --title "${TITLE}" --notes-file release-notes.md \
  --target "${BRANCH:-main}"
```

- 也可从 CHANGELOG 提取 `[X.Y.Z]` 小节内容到临时文件后传入 `--notes-file`
- `--target` 仅在 tag 由 `gh` 自建时使用：tag 已在第 1 步创建并推送时再传 `--target` 会被忽略或与既有 tag 冲突（行为依 gh 版本，Assumption）→ 默认走「先建 tag → push → gh 不再建 tag」这条路径

## 3. 验证

```text
gh release view "${TAG}"                                   # view release details
gh release view "${TAG}" --json assets --jq '.assets[].name'  # list all assets
gh release list --limit 5 --json tagName,isLatest,createdAt
```

## 4. 回滚 / 修正

**下列命令均为破坏性操作：执行前必须按 `prohibitions.md`「人工确认协议」取得当轮确认**（面板展示目标 tag / remote / 影响面），禁止自动执行。

```text
gh release delete "${TAG}"           # delete release (keeps tag)
git tag -d "${TAG}"                  # delete local tag
git push origin ":refs/tags/${TAG}"  # delete remote tag
```

## 5. 输出格式

```text
## 发布摘要
Tag: v1.2.3
Target: main (abc1234)
Title: Release v1.2.3
Assets: dist/app.tar.gz (2.3MB)
Status: ✅ Published at https://github.com/owner/repo/releases/tag/v1.2.3
```
