# Studio PR 2 — Shells, Wizard & Local Draft

Owner approved this stage after PR #5 Merge `2d33ef010d8748ae5a3a5daf9f2e58f928120332`. Demo stories are accepted; [editorial follow-up](../product/backlog.md) is non-blocking. Working branch: `feat/studio-wizard-draft`. No Workspace, page map or Reader in this PR.

## Route and visual boundaries

`/studio` uses its own client app and CSS module, the approved paper #FAF7F0 / green #285548 / terracotta-detail direction, serif headings and readable form text. Existing home/privacy pages moved to `(site)` without changing URLs. Their header/footer and CSS are scoped to `.site-shell`; the shared root contains only document metadata/base CSS. No Studio link is added to the public landing. Direct Preview URL is the review entry point.

Five steps remain visible, but only Start/Heroes/Adventure are implemented; Map/Reader stay disabled. After composition an explicitly temporary result shows title, cast, intro and dedication. It is not a page editor or full book reader. Technical samples/demo portraits are original static SVGs; photo selection does not change them or establish likeness. Style cards change only demo color treatment. Optional sample acknowledgment lives in memory and resets on photo/style changes.

## Server availability

`isStudioEnabled` denies VERCEL_ENV=production or APP_ENV=production first. Vercel Preview/Development are allowed; unknown hosted values or VERCEL=1 without VERCEL_ENV deny. Local next dev or local APP_ENV=development/preview are allowed. No new hosted variables/settings.

The page awaits `connection()` and is force-dynamic, so availability is decided per request before Studio rendering rather than baked into a Preview build. Denial returns 404, including direct navigation. Noindex remains defense in depth, not the access gate. This is an environment visibility restriction, not user authentication; demo source/static assets contain no private information. Changing Production availability requires separate owner approval.

## Form, composition and snapshots

React Hook Form + Zod handles an explicit DraftInput containing both modes' uncommitted fields. Unlike StoryBrief, it permits temporarily empty names/ideas or incomplete date text so drafts do not lose typing. IDs, cast order, counts, field types/lengths and unknown fields remain validated. `toStoryBrief` selects the requested union branch and applies strict domain validation before compose. No arbitrary field stripping or photo-to-domain conversion.

Hero IDs survive navigation/edits. Removing a hero releases its photo and acknowledgment; adding another creates a new ID. Hero errors focus the first invalid input. Names, error text and date hints have separate accessible names/descriptions. Enter on the hero step advances validation rather than skipping adventure selection.

Only explicit composition calls the existing provider. An AbortController/request ID rejects cancelled or stale results, and failures preserve any previous book. Title/dedication/style-only changes reuse the plan and update the valid book snapshot without another compose call. Settings cover art/title/names follow pending mode/template/form values; result cover art/title/names follow only the composed book snapshot, even when a restored draft contains different pending form data. Preview changes alone never call compose. No user-entered fields are sent to the existing request API, URLs, logs or telemetry.

## PhotoSession

Separate volatile object-URL maps keyed by hero ID. JPEG/PNG/WebP only, nonempty, up to 10 MiB, with actual browser image-decode verification. Every new file choice invalidates the previous pending decode before type/size validation and revokes its pending URL, including invalid replacements. The UI also checks a per-selection identity before applying success/error/finally effects or clearing the native file input. Old completions cannot erase a newer error, file choice, acknowledgment or pending state. Removing a hero, explicit cleanup and pagehide/unmount invalidate these identities and release current/pending URLs. Invalid images show bounded Ukrainian errors without filenames/raw exceptions. Photo errors/pending decodes block advancing until corrected; no photo is required for the demo.

No File, filename, object URL, EXIF or acknowledgment enters RHF values, StoryBrief, Book or DraftV1. Reload/restoration requires reselecting photos. No upload endpoint, image service or Supabase storage exists in this stage.

## Local draft

One opt-in record at `yis:studio:draft:v1`, limited to 250,000 characters. DraftV1 stores schemaVersion, UTC updatedAt, incomplete validated DraftInput, nullable validated base Book, step, empty overrides and cover ReaderPosition. A result step requires a valid book. Overrides/Reader position variants are deliberately not implemented ahead of later stages.

Read after mount; offer restore rather than silently replacing current data. Writes debounce 500 ms and flush on step transition/pagehide. “Saved” follows successful setItem. Disabling saving removes the stored copy. Confirmed explicit deletion immediately disables autosave and clears current form/book/photos/acknowledgments, cancels composition and invalidates pending selections, regardless of storage availability or removal failure. The delete action remains available during composition for this cancellation. Async storage operation results are ignored after a newer operation epoch. Clearing tab data and deleting the saved copy have separate truthful messages: success, inaccessible/failed copy removal, or another tab's changed copy preserved. Failed removal does not imply erasure from disk; no debounce/pagehide write follows cleanup until explicit user opt-in. Private/quota-blocked storage otherwise continues in memory with a warning; unknown/corrupt versions remain untouched until explicit deletion/replacement. Unrelated storage keys are never removed.

The repository compares the current raw record with its last observed value before save/remove; storage events pause autosave on another tab's change or deletion. Loading the other version or replacing it requires an explicit choice. This is conflict detection, not atomic cross-tab locking or collaborative editing. Browser eviction/abrupt termination may lose data; a local draft is not a backup or cross-device/cloud project. Preview URLs have separate origins/storage.

## Verification and handoff

Desktop/mobile captures and the scope of visual inspection: [Studio PR 2 visual review](../design/studio-pr2/README.md).

Unit tests cover strict DTO/photo rejection, incomplete form versus strict compose, corrupted/unknown records, quota/unavailable storage, conflicts/explicit replacement, metadata-only reuse, photo decode/cancellation/revocation and environment precedence. Playwright covers both paths, navigation/IDs, snapshot reuse, restore/delete, photo/approval volatility and HTTP payload privacy, storage blocked/quota/conflict states, mobile overflow and keyboard flow.

A second local server on port 3101 runs the same Preview-built artifact with VERCEL_ENV=production and APP_ENV=preview; direct `/studio` must return 404 and intake 503. The normal Preview test server remains 3100. No hosted settings are changed by tests. Run `npm run verify:full` before publication; require final-head Actions and Vercel Preview before owner functional/visual review. Only the owner merges; PR 3/4 are not started.
