<div align="center">
  <img src="LOGO.png" alt="UM Skills Logo" width="320" height="320">

  # UM Skills — Engineering Skill Chain Library

  <p align="center">
    <strong>Any-host capability discovery (verified on DSH / OpenCode / Codex) engineering skill chain library</strong><br>
    Plan → Commit → Release, with Review insertable at any stage
  </p>

  <p align="center">
    <b>English</b> · <a href="README.md">简体中文</a>
  </p>

  <p align="center">
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="MIT License">
    </a>
    <a href="https://github.com/unforgetmemory/um-skills">
      <img src="https://img.shields.io/badge/repo-um--skills-1a1a2e?style=flat-square&logo=github" alt="GitHub Repo">
    </a>
    <a href="https://ko-fi.com/unforgetmemory">
      <img src="https://img.shields.io/badge/☕%20ko--fi-Support%20Project-FF5E5B?style=flat-square" alt="Ko-fi">
    </a>
    <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.6.0-4ecdc4?style=flat-square" alt="Version 0.6.0"></a>
    <img src="https://img.shields.io/badge/hosts-any-45b7d1?style=flat-square" alt="Any agent host">
  </p>
</div>

---

## 📋 Table of Contents

- [✨ Introduction](#-introduction)
- [🚀 Quick Start](#-quick-start)
- [🧩 Skills Overview](#-skills-overview)
- [🏗️ Architecture](#-architecture)
- [🧠 Capability Discovery](#-capability-discovery)
- [📁 Project Memory](#-project-memory)
- [🛠️ Development & Self-Check](#-development-self-check)
- [🔄 Upgrade Notes](#-upgrade-notes)
- [📚 Detailed Design](#-detailed-design)
- [🤝 Support the Project](#-support-the-project)
- [📄 License](#-license)

---

## ✨ Introduction

**UM Skills** is an engineering skill chain library for AI Agents, covering the full software development lifecycle:

| Stage | Skill | Responsibility |
|-------|-------|----------------|
| Plan → | **umpp** | Structured investigation and architecture-first execution for complex multi-step tasks |
| Commit → | **umcommit** | CHANGELOG audit + Conventional Commit + atomic commit + push |
| Release → | **umrelease** | CI dry-run gate + professional Release Notes + SemVer/CalVer versioning |
| Review ↔ | **umreview** | MRI-style five-axis code review + security audit + test coverage + cleanup |
| Analyze ↕ | **uma** | Read-only project analysis & explanation: structure, chains, reference points, refactor trade-offs, cross-language idioms |

Five professions form a complete engineering pipeline (with **uma** as an independent read-only lane usable at any stage). Works on any AI Agent host (verified on **DSH**, **OpenCode**, **Codex**): capabilities are discovered from the context header and tool environment at runtime, native-first, with no per-platform tool inventory.

> 💡 **Design Philosophy**: Software is a living organism, not a one-time modification. Abstraction emerges from real change (Evolution First). No layer absorbs the content of another; each subagent carries only its own chain's references.

---

## 🚀 Quick Start

### Install via skills CLI (vercel-labs, recommended)

```bash
npx skills add unforgetmemory/um-skills
```

> Umbrella single skill: the only skill directory `skills/um/` embeds the entry
> router, five profession route tables, and the single copy of
> references — one source of truth, zero duplication, install as-is
> ([ADR-003](docs/adr/ADR-003-umbrella-single-skill.md)).

### Deploy to DSH

```bash
cp -r skills/um ~/.agents/skills/          # user root (rank 500)
# or inside a project: <project>/.dsh/skills (rank 100) / <project>/.agents/skills (rank 200)
```

> Roots are scanned in ascending rank: `<project>/.dsh/skills` › `<project>/.agents/skills` ›
> preset `customSkillDirs` › `$DSH_HOME/skills` › `~/.agents/skills`.
> Added / renamed / deleted skills are picked up by the watcher without a restart, and body
> edits apply on the next load. Verify after deploying: `skill um` loads successfully; an
> `unknown` error means the current profile's preset does not scan that root
> (see [ARCHITECTURE.md](ARCHITECTURE.md) sections "路径约定" and "能力自探测").

### Deploy to OpenCode

```bash
cp -r skills/um ~/.opencode/skills/
```

### Usage

In any supported environment, speak the trigger words to your AI Agent to invoke the corresponding skill:

| Trigger | Effect |
|---------|--------|
| `umpp` | Start Planning: Problem Statement → Spec → TODO → Wave Execution → Verification |
| `umcommit` | Start Commit: CHANGELOG + audited commit + push (single decision panel) |
| `umrelease` | Start Release: CI dry-run gate → Release Notes → version tag → gh release |
| `umreview` | Start Review: MRI-style five-axis code review, no commit or push |
| `uma` | Start Analysis: read-only explanation of structure / chains / reference points / trade-offs, no code |

---

## 🧩 Skills Overview

> The five professions are consolidated into the single umbrella skill **um**
> ([ADR-003](docs/adr/ADR-003-umbrella-single-skill.md)): after install, trigger
> words route to the matching profession table below.

| Skill | Domain | One-liner | Documentation |
|-------|--------|-----------|---------------|
| [**umpp**](skills/um/professions/umpp.md) | 📐 Planning | Structured investigation and architecture-first execution for complex multi-step tasks | [Router](skills/um/professions/umpp.md) |
| [**umcommit**](skills/um/professions/umcommit.md) | ✅ Commit | CHANGELOG + audited commit + push (single decision panel, version-aware) | [Router](skills/um/professions/umcommit.md) |
| [**umrelease**](skills/um/professions/umrelease.md) | 🚀 Release | CI dry-run gate → Release Notes → SemVer/CalVer tag → gh release | [Router](skills/um/professions/umrelease.md) |
| [**umreview**](skills/um/professions/umreview.md) | 🔍 Review | MRI-style five-axis review + security/gitignore/test/cleanup, no commit or push | [Router](skills/um/professions/umreview.md) |
| [**uma**](skills/um/professions/uma.md) | 🔬 Analysis | Read-only project analysis & explanation: structure, chains, reference points, refactor trade-offs, cross-language idioms (region wiki memory, gitRef change-aware refresh) | [Router](skills/um/professions/uma.md) |

### Skill Chain

```
umpp (Planning) ──→ umcommit (Commit) ──→ umrelease (Release)
       ↑ Review (umreview) insertable at any stage
uma (read-only Analysis) ── independent lane, insertable at any stage
```

---

## 🏗️ Architecture

The project uses a **three-layer architecture** for progressive disclosure and on-demand loading:

```
┌───────────────────────────────────────────────────────────────┐
│  L0  Base Constraints Layer                                   │
│  um/references/ (7 files)                                     │
│  Meta-constraints · Prohibitions/Gates · Capability Discovery │
│  Context Adaptation · Decision Panel · Subagent Orchestration │
│  Project Memory                                               │
├───────────────────────────────────────────────────────────────┤
│  L1  Skill Orchestration Layer                                │
│  Entry SKILL.md + professions/ five router tables             │
│  umpp · umcommit · umrelease · umreview · uma                │
├───────────────────────────────────────────────────────────────┤
│  L2  Process Rules Layer                                      │
│  um/references/ (29 granular files)                           │
│  Each file = one independently delegatable task boundary      │
└───────────────────────────────────────────────────────────────┘
```

### Key Mechanisms

- **Capability Discovery** — Context header → host fingerprint → slot mapping → gap probing; native-first, and when the host is unknown: full exploration + one question + re-probe ([ADR-006](docs/adr/ADR-006-capability-discovery-over-adapters.md))
- **Decision Panel** — Multi-question GUI dialog in one pass, version options auto-adapt (SemVer/CalVer)
- **Wave Iteration** — Step completeness first; the only degradation when capacity is low is finer waves, never skipping steps
- **Subagent Orchestration** — Decision tree dispatch, each subagent carries only its own chain's references
- **Umbrella Single Skill** — one skill `um` inside the unified top-level container: canonical is the artifact, single source of truth with zero duplication ([ADR-003](docs/adr/ADR-003-umbrella-single-skill.md))
- **uma Memory Octopus** — region wiki memory: gitRef change-aware on-demand refresh (FRESH = zero write), region locks against concurrent writes, answer evidence always from live reads ([ADR-004](docs/adr/ADR-004-uma-readonly-analysis.md))
- **Cache Stability** — Zero dynamic values in instruction text, stable KV Cache prefix

> 📖 See [ARCHITECTURE.md](ARCHITECTURE.md) for the complete architecture design.

---

## 🧠 Capability Discovery

Since v0.6.0 the library ships no per-platform tool inventory: the tool surface is a runtime product of profile bundles × agent presets, so static lists go stale ([ADR-006](docs/adr/ADR-006-capability-discovery-over-adapters.md)). Every session discovers capabilities in four steps:

1. **Context header** (zero cost): tool list and descriptions, skill directories, MCP/plugin notes, time block, permission and approval statements, delivery channel
2. **Host fingerprint**: environment-variable prefixes, config directories, entry `--version` / `--help`
3. **Slot mapping**: map observed tools to 17 capability slots — read · write · search · exec · background jobs · confirmation · plan & checklist · skill loading · subagent · large-scale orchestration · team & task board · persistent memory · network · code intelligence · context compaction · deliverable presentation · extension management
4. **Gap probing**: an empty slot the task needs → probe in one batch; unknown host → full exploration → ask once (dsh / opencode / codex / zcode / qoder / other) → re-probe by name → minimal common set

Rules:

- **Evidence states**: each slot is `verified / unverified / none`; verified means at least one successful call — never treat "listed" as "usable"
- **Native first**: never emulate an existing native tool with shell (`cat` instead of read, `sed` instead of edit, `find|grep` loops instead of native search)
- **Session profile**: results live in the session; optional file `.um.agents/memory/capability-profile.local.md`
- **Probe, don't install**: installing plugins, editing host config or permissions always goes through the decision panel

---

## 📁 Project Memory

Each project root can have a `.um.agents/` directory for persisting engineering context:

```
.um.agents/
├── constraints/          Checked in (team shared)
│   ├── hardcode-index.md Hardcoded semantic index (never miss a version bump)
│   └── project-rules.md  Project-specific rules
├── memory/               Not synced (*.local.md: capability profile, decision drafts, traps)
│   └── uma/              uma analysis cache (region wiki pages + index + locks, gitRef change-aware refresh)
```

- `constraints/` — Team shared, committed with the project
- `memory/` — Local only, not synced (self-contained `.gitignore`)

---

## 🛠️ Development & Self-Check

Repo layout:

```
um-skills/
├── skills/um/                     ← the only skill (canonical = artifact)
│   ├── SKILL.md                   ← entry router (trigger → profession + prerequisites)
│   ├── professions/               ← five profession routers
│   └── references/                ← L0 (7) + L2 (29)
├── scripts/check-consistency.mjs  ← repo self-check (zero deps, not installed)
└── docs/                          ← ADRs and archive (human-facing)
```

Run the self-check before committing rule or doc changes (Node ≥ 20.11):

```bash
node scripts/check-consistency.mjs   # exit 0 = all checks passed
```

It runs 8 check classes (plus an input-existence precondition): relative links and heading anchors, table columns, fenced blocks, banned wording (platform tool names / legacy layer names), version surfaces (VERSION / CHANGELOG / index / README badge), token ledger, tree invariants (42 files / L0=7 / L2=29) and deploy-copy drift.

Deploy-copy sync (verification only):

```bash
robocopy skills\um "$env:USERPROFILE\.agents\skills\um" /MIR   # PowerShell
cp -r skills/um ~/.agents/skills/                               # POSIX
```

---

## 🔄 Upgrade Notes

Upgrading from 0.5.x to 0.6.0 is a **breaking change**:

- `skills/um/adapters/**` and `references/environment-routing.md` are removed; the old content is archived under `docs/archive/adapters/` (human reference, never loaded)
- If you extended the adapters, move to "capability slots + runtime evidence"; adding a host needs one row in `capability-discovery.md` §6
- Re-copy the deploy directory and delete the old `adapters/` after checking the path: `rm -rf ~/.agents/skills/um/adapters`
- See [ADR-006](docs/adr/ADR-006-capability-discovery-over-adapters.md) and [CHANGELOG.md](CHANGELOG.md)

---

## 📚 Detailed Design

| Document | Content |
|----------|---------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Three-layer architecture, capability discovery, decision panel, wave iteration, token budget, maintenance guide |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [umpp router](skills/um/professions/umpp.md) | Planning skill router |
| [umcommit router](skills/um/professions/umcommit.md) | Commit skill router |
| [umrelease router](skills/um/professions/umrelease.md) | Release skill router |
| [umreview router](skills/um/professions/umreview.md) | Review skill router |
| [uma router](skills/um/professions/uma.md) | Analysis skill router |
| [ADR-006](docs/adr/ADR-006-capability-discovery-over-adapters.md) | Decision record: capability discovery replaces platform adapters |
| [scripts/check-consistency.mjs](scripts/check-consistency.mjs) | Repo self-check (zero deps): links + anchors / tables / fences / banned words / version / token ledger / tree constants / deploy copy |

---

## 🤝 Support the Project

If you find this project helpful, consider supporting it:

<p align="center">
  <a href="https://ko-fi.com/unforgetmemory">
    <img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="☕ Buy me a coffee" width="240">
  </a>
</p>

<p align="center">
  <a href="https://ko-fi.com/unforgetmemory">
    <img src="https://img.shields.io/badge/donate-ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Donate via Ko-fi">
  </a>
</p>

---

## 📄 License

This project is open source under the [MIT](LICENSE) License.

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/unforgetmemory">unforgetmemory</a></sub>
</div>
