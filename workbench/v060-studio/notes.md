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
