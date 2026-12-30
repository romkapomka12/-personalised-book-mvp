# Studio Story Engine — v0.6.0

Update after owner Merge PR #5: domain and demo editorial content accepted. [PR 2 Wizard/local draft](studio-wizard-draft.md) introduces the route with a runtime Production gate; the PR 1 boundary/history below remains as context.

## Delivery boundary

Owner approved implementation on 2026-12-28 after PR #4 merged at `96147e7fb48dbdc1cfbc219652fa9753c26a8106`; main CI 52180939660 passed. Active checklist: [v060-studio](../../workbench/v060-studio/plan.md).

This first Studio PR implements domain/content/providers only. It adds no route, UI, browser persistence, photos, API, Auth, cloud storage, SQL, image generation or paid SDK. `/studio` remains absent. Package version stays 0.5.1; version bump is not implied by a workstream name. Later PRs are sequential and require owner Merge.

## Contracts and layout

`src/domain/story/layout.ts` centralizes the only supported layout, square-24-v1: 24 interior pages, intro 1 right, eleven text/art scenes at 2i/2i+1, dedication 24 left, separate unnumbered cover. Reader resolution produces fourteen positions including cover; empty halves have null ordinals and are not pages.

Zod strict unions define template/creative StoryBrief, HeroInput, StoryPlan, Scene and Book. Hero IDs are UUIDs; roles lead/partner/helper follow cast order, same names are valid. 1–3 heroes, ages 3–8, Ukrainian only. Unknown layouts/template versions, fields from the other mode, photo metadata, unresolved variables, empty/overlong text and duplicate IDs are rejected. Errors are validation results, not diagnostic payloads; future UI must not log raw Zod input/errors.

StoryPlan separates narrative text, artBrief and sampleAssetId. Book stores a parsed snapshot of the composition inputs, one base plan, revision and page references. Text is not duplicated in Page. validateBook verifies exact ordinal order, endpoints, scene pairing, hero contributions by reference and registry existence. This is structural validation, not proof of narrative quality.

buildBook receives the book UUID from its caller; domain code has no clock, React, network or browser dependency. validateStoryPlan receives an asset-existence predicate so domain does not depend on asset content. Metadata titleOverride/dedication lives in the book brief, not generated prose; later UI edits it without compose. Overrides, DraftV1 and Undo/Redo will be introduced with their owning PRs, not speculative persistence in PR 1.

## Providers and original editorial content

StoryProvider.compose(brief, signal) returns a validated StoryPlan. TemplateProvider and MockProvider are explicitly selected; no fallback or paid adapter exists. Cancellation is supported, including delayed Mock cancellation. Mock can simulate bounded latency, failure, timeout and malformed output. It is labeled demo and intentionally uses a fixed original narrative: user idea, setting and tone inform descriptions, not an arbitrary-story AI promise.

Two original Ukrainian templates use typed editorial fragments (literal, name, gender and cast condition), not an action appended to a finished scene. The youngest hero selects young/older; each band has its own full/short text. Names remain nominative. Long-name overflow selects only that band's short version; participants/names are never removed or truncated. If it cannot fit within 320 characters, composition fails explicitly. The renderer checks identical casts in both lengths and rejects missing/unnamed actor references. Scene heroIds derive from rendered name fragments; artBrief includes the exact same cast IDs, roles and count (1000-character limit). Shared team scenes occur at least three times before each finale. The three style IDs remain metadata, not generated art or resemblance.

Dedication date accepts empty, YYYY (0001–9999) or valid YYYY-MM-DD. Other formats/whitespace/year zero are rejected. This is independent of request/consent handling. [Editorial revision and before/after examples](../editorial/studio-revision-1.md).

[Twelve complete editorial cases](../../tests/fixtures/studio/editorial-review.md) are a generated review baseline: two templates × three cast sizes × two age groups. They do **not** represent owner approval. Tests also exercise gender combinations and difficult/repeated names. The owner must review grammar, age suitability, narrative continuity and each child's contribution before Merge. Changing the baseline uses an explicit Vitest snapshot update and another editorial review.

## Assets

`src/content/stories/sample-assets.ts` maps stable sampleAssetId to path, SVG/WebP format, dimensions, alt and technicalDemo status. Twenty-seven small original SVGs are temporary technical samples: two templates with cover/intro/eleven scenes plus one creative sample. Their drawings are schematic, contain no book prose or child photos and make no likeness claim. The creative demo intentionally reuses its technical sample. Future approved WebP changes the entry/resource, not Story Engine logic. No reference PDF/HTML assets or third-party implementation were copied.

## Remaining approved PRs

- PR 2: separate site/Studio shells; server-only environment guard before rendering. Production takes precedence and returns 404, unknown hosted environments deny access; local development/Preview available. Use dynamic rendering and noindex. Test a Preview-built artifact under a local production environment on port 3101 without hosted changes. Wizard and photo-only-memory lifetime; opt-in 500 ms debounced DraftV1 with strict read/write validation and explicit cross-tab conflict handling.
- PR 3: map of 24 pages plus cover, field overrides, 50-command in-memory Undo/Redo, original-field reset, metadata synchronization, candidate-before-confirmed-replacement, requestId stale-result defense. Navigation never composes. Failed candidates preserve the old book.
- PR 4: paper-page turn with CSS transforms, immediate reduced-motion navigation, keyboard/swipes, fourteen-position thumbnail strip, personalized cover, page-24 dedication, selected-pair navigation and mobile readable text. Explicit Unslop audit keeps the approved paper/green/terracotta character; no paid imagery.

Every functional PR runs verify:full and must have successful current-head CI/Preview. Owner merges. Production visibility changes, intake activation, hosted settings and environment secrets are not authorized by this document.

## Future systems — documentation only

See [future Character Engine research](future-character-engine.md). Current HeroInput and volatile PhotoSession must not become an implicit Character Engine, biometric pipeline or cloud photo store.

Future generation accounting must distinguish GenerationJob (logical operation), GenerationAttempt (each provider attempt), UsageRecord (actual metered usage), CostEstimate (forecast, not invoice) and IdempotencyKey (logical duplicate suppression). Track failed/abandoned attempts and uncertain provider outcomes before retries; provider acceptance alone is not delivery. These concepts have no runtime types, database tables, services or SDK in this PR.
