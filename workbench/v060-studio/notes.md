# Decisions

- Layout configuration is the only source of physical counts; no generalized print engine.
- Strict data contracts exclude photo/session information. Story text and illustration description/asset references are distinct; eventual typesetting overlays text independently of image generation.
- Template content is original, uses shared episode blocks and explicit cast/age variants; editorial quality still needs owner review, especially gender and contribution of each child.
- Temporary SVGs are created in repository code, not copied from PDF references or produced by an image service. Registry replacement with future approved WebP must not affect Story Engine logic.
- Future Character Engine references are research only. No external code copied, repositories installed or AI/model services invoked.
- Unslop was explicitly requested for PR 4 design audit; PR 1 does not change the landing or implement UI.
- Maximum-length three-child names exposed a page overflow; templates now use an existing short editorial block when necessary without trimming names/contributions. Mock has a short final block for the same boundary. Tests cover this explicitly.
- Character reference research was viewed read-only, not cloned. Upstream README claims and model-specific workflow examples are research pointers, not quality/commercial-license guarantees or chosen providers.
- 2026-12-29 interruption audit: 72ce436 was already pushed with all implementation/local checks complete, but no PR existed. Created PR #5, then verify its final checkpoint-inclusive head in CI/Preview. Keep owner editorial review/Merge as the remaining gate; do not expand into PR 2.
- Owner editorial revision: replace suffix-only personalization with typed fragments and explicit solo-role fallback. Rendered names determine scene participants, and image descriptions use those exact IDs/counts. No template engine/dependency/eval/React introduced.
- Long names now select full/short within the same age group, never young as a fallback for older. Both versions must preserve the same participants and remain within the page limit. Dedication dates support year-only, with year zero/partial/invalid calendar values rejected.
- PR 2 approved after PR #5 owner Merge: draft form values intentionally allow incomplete names/dates; toStoryBrief applies strict domain validation only before composition. Book snapshot remains valid and separate from pending form changes.
- Runtime connection() plus force-dynamic prevents Preview prerender from becoming an accessible Production Studio. Production env wins even over APP_ENV=preview; local test server 3101 checks the same built artifact. No hosted setting or new env flag.
- Native localStorage contains one validated bounded text record only; revision checking/storage events provide conflict detection, not collaborative editing or atomic multi-tab locking. Unknown/corrupt records require explicit removal/replacement, quota errors stay in memory.
- PR #6 technical review: PhotoSession must invalidate before validating a replacement, and UI selection ownership must also guard catch/finally/native input clearing. Session-only stale guards are insufficient for UI side effects.
- Confirmed deletion always clears volatile tab state first, while the repository preserves changed cross-tab data and reports storage failures. Disable saving before reset and ignore older async storage results; never claim the disk copy was deleted when only tab cleanup succeeded. Settings cover art must not use the previous composed plan.
