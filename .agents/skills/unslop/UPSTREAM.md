# Unslop — repository installation

- Author: **Damir Sokolovsky ([@heydamir](https://x.com/heydamir))**.
- Source: https://github.com/heydamir/unslop
- Upstream commit: `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`.
- Skill source: https://github.com/heydamir/unslop/tree/7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd/skills/unslop
- Installed: 2026-12-20, repository scope, `.agents/skills/unslop/`.
- License: **CC BY 4.0**, https://creativecommons.org/licenses/by/4.0/ . The upstream [LICENSE](LICENSE) and [CITATION.cff](CITATION.cff) are preserved. Retain the author, source and license when sharing; identify adaptations. This attribution covers the vendored skill, not a change of license for the rest of Yours in Story.

## Contents and local changes

All 17 files from upstream `skills/unslop/` were copied, including all references, five WebP images, `agents/openai.yaml` and three scripts. No upstream `.git` directory was copied. Root LICENSE and CITATION.cff were added alongside this notice and UPSTREAM.json. A local .gitattributes preserves exact bytes/checksums across Windows checkouts and accepts the original license's trailing blank line.

Adaptations: appended `policy.allow_implicit_invocation: false` in `agents/openai.yaml` (original interface retained); on 2026-12-27 removed only the unused `writeFileSync` import from `scripts/story.mjs` to resolve lint. The script was not executed. SKILL.md, references, images and other scripts are unchanged. [UPSTREAM.json](UPSTREAM.json) records original SHA-256 hashes and the modified script's local hash for comparison.

## Usage

Explicit frontend review only, for example:

```text
$unslop перевір дизайн головної сторінки; спочатку лише аудит
```

The project AGENTS.md governs scope, privacy and permission to edit. Do not activate this skill for backend, database, authentication, API, billing or infrastructure work. Installing it does not authorize a redesign, image generation, publication, or execution of its helper scripts.

## Static script and dependency review

- `scripts/snapshot.mjs`: uses Node built-ins and Playwright/playwright-core with Chromium. Opens the explicitly selected URL/local HTML, fetches page assets and writes an HTML snapshot and PNG. Local CSS reads are constrained to the input's directory. A future run must use an authorized page and output path, without children's photos or private customer data.
- `scripts/story-path.mjs`: Node path/filesystem helpers used by the story server; checks decoded paths, real paths and directory boundaries. No external package dependency.
- `scripts/story.mjs`: uses Node built-ins, story-path, Playwright/Chromium and optional ffmpeg for video export. Serves the selected story directory on loopback, writes frames/video and recreates/deletes `.story-frames` next to the input. Use an isolated output directory when explicitly requested. ffmpeg is invoked with an argument array, without a shell.
- No package manifests, install hooks or bundled dependency trees exist in the skill. No downloaded script was executed during installation. No npm or system dependencies were installed. Snapshot/video execution was not tested.
- The original unused `writeFileSync` warning in story.mjs was fixed on 2026-12-27 by removing that import only; the adaptation is recorded above and in the manifest.

## Verification

- All upstream files were byte-checked before the explicit-only metadata adaptation; original file hashes are recorded.
- Codex's actual SKILL.md parser accepted the YAML frontmatter without a skill error.
- On 2026-12-20, the installed VS Code Codex binary (`0.162.0-alpha.17.2`) was queried through app-server `skills/list` with the repository cwd and `forceReload: true`. It returned `name: unslop`, `scope: repo`, `enabled: true`, the expected local SKILL.md path, and no Unslop errors. No model turn, design workflow or downloaded script was run.
- Discovery was checked in a fresh local app-server process, not the running IDE session. In the existing IDE picker, try `$unslop` on the next turn. If it does not appear, start a new Codex session; restart/reload Codex only if discovery remains stale. The current chat's preloaded catalog was not independently refreshed by this check.

## Safe updates

1. Work on a separate tooling branch with a clean tree. Select an immutable upstream commit; do not update from a moving branch without recording its SHA.
2. Read that revision's README, SKILL.md, license, scripts and dependency changes before copying or running anything. Check for additional notices or redistribution restrictions.
3. Stage the full `skills/unslop/` directory in a new temporary destination with the trusted skill-installer helper (`--ref <SHA> --dest <temporary-skills-parent>`). Never execute the downloaded scripts during review/install.
4. Compare the staged tree against this copy and UPSTREAM.json. Preserve every required reference/script, root license and author credit. If redistribution becomes unclear, keep the new version local and excluded from Git.
5. Replace only this skill directory, retaining the explicit-only policy and project-specific installation notes. Identify any adaptations, refresh file hashes and update the pinned SHA here and in AGENTS.md.
6. Validate frontmatter and relative references, compare the complete file inventory, run `skills/list` with `forceReload: true`, and check the diff contains only tooling files. Do not change runtime dependencies, application UI or infrastructure as part of the update.
