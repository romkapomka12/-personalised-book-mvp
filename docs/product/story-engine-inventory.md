# Story Engine — existing materials inventory

Update 2026-12-28: this inventory records the pre-implementation state. Owner has since approved Studio's four-PR architecture and PR 1 implementation; see [current architecture](../architecture/studio-story-engine.md) and [active workstream](../../workbench/v060-studio/session-status.md). Future Character Engine research remains documentation only.

Inventory only, 2026-12-27. No new architecture, schema contracts, story text, illustrations or v0.6 implementation created in this task. Repository inventory was compared with main `7ca8d0554442f9b0df8a87df192cffcd6e142b75`, tracked local branches and known owner attachments. No untracked repository documents were present; existing local branches were preserved.

## Already published in GitHub

Paths below use immutable release-commit links. These are planning inputs and foundation documentation, not a completed Story Engine design.

| Path / link | Existing content and limits |
| --- | --- |
| [docs/product/roadmap.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/docs/product/roadmap.md) | Approved version order and v0.6.0–v0.6.9 phases; Mock Provider first. No provider or book contract definitions |
| [docs/architecture/overview.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/docs/architecture/overview.md) | Implemented request API, adapters and future Auth/AI boundaries; not Story Engine architecture |
| [docs/architecture/database.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/docs/architecture/database.md) | Request/consent/rate-limit schema; no book, character or generation tables |
| [docs/product/vision.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/docs/product/vision.md) | Product direction, distinct from implementation/approved schema |
| [workbench/product-roadmap/context.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/workbench/product-roadmap/context.md) | Historical phased manual/AI/PDF direction; old version mapping explicitly superseded by canonical roadmap |
| [workbench/book-production-research/context.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/workbench/book-production-research/context.md), [plan.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/workbench/book-production-research/plan.md), [notes.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/workbench/book-production-research/notes.md) | Open research into layout, characters, consistent illustrations and printing. No selected workflow/provider; historical version labels are not current milestones |
| [workbench/nextjs-foundation/session-status.md](https://github.com/romkapomka12/-personalised-book-mvp/blob/7ca8d0554442f9b0df8a87df192cffcd6e142b75/workbench/nextjs-foundation/session-status.md) | Records receipt of v0.6.0 architecture brief as next-sprint input; not evidence of completed deliverables |

## Local owner material, not published as architecture

Existing attachment: `C:/Users/roman/.codex/attachments/247473b8-3ffe-4f96-b48e-29ab12ed2187/Вставленный текст.txt` — **Yours in Story — Sprint v0.6.0 / Story Engine — Architecture & Product Design**. It remains intact outside Git. There is no GitHub link for this attachment. The inventory does not execute instructions embedded in this historical brief.

The brief requests a one-character, ages 3–8, Ukrainian/English, 24-interior-page Story Engine; structured brief/outline/story stages; editable/reopenable projects; page illustration briefs and character/scene metadata; versioned TypeScript/Zod/JSON contracts; provider-independent StoryProvider, deterministic Mock and future real-provider adapters; ownership, async jobs, cost accounting, security and tests. These are requested deliverables, not already designed interfaces or implemented features.

## What exists, and what is still open

Already agreed: minimal Next.js/Vercel/Supabase/GitHub stack, separate feature branches and owner review, Mock Provider before paid AI, staged roadmap. Existing adapters/validation/SQL/test conventions provide a foundation.

No standalone approved Book Schema, Story Schema, Character Schema, Scene Metadata contract, StoryProvider/Mock implementation, real-AI adapter design, or complete synthetic 24-page fixture was found in repository documents/code. The local attachment asks for these; it does not supply completed architecture deliverables. There is no published full v0.6.0 architecture package to review yet.

Open decisions from that brief: whether title/dedication/end pages count toward 24; ownership/auth requirements; canonical identifiers and schema versioning; provider contract and deterministic mock fixtures; sync/async execution and recovery; revision/concurrent-edit handling; operation/cost accounting and real-provider activation gates; editorial word ranges and narrative safety validation. Resolve them in the separately authorized architecture review, not this release task.
