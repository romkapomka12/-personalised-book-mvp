# Future Character Engine — research and boundaries

**Future research only**, added 2026-12-28 at the owner's request. No listed component is implemented in v0.6.0. No external code/assets copied, repositories installed, models downloaded or AI API invoked. Current release uses HeroInput plus a volatile browser PhotoSession only.

## Sources and verification limits

Read-only source review on 2026-12-28; links are moving upstream references, not pinned/approved dependencies. README claims do not establish quality, safety, commercial permission or suitability for children's photographs.

| Reference | Research relevance / limit |
| --- | --- |
| [buildfastwithai/storybook](https://github.com/buildfastwithai/storybook) | README describes structured story generation and Zod validation. Owner identified appearance/theme handling for further investigation. Do not adopt its browser API-key storage or provider choices. |
| [mhubrich/storybook-ai-generator](https://github.com/mhubrich/storybook-ai-generator) | README describes front/side/three-quarter/back character views and style/relationship configuration. Owner identified labeled image inputs; their precise mapping, limits and behavior need a dedicated future code review. |
| [cn-vhql/StoryCraft](https://github.com/cn-vhql/StoryCraft) | README separates story editing from illustration generation. Persistent character/style behavior is a future review target, not a verified consistency guarantee. |
| [FireRedTeam/StoryMaker](https://github.com/FireRedTeam/StoryMaker) | Identity-consistency research with multiple components/checkpoints and a face encoder. Treat as a research reference; upstream/dependency/model-weight/commercial rights require separate review. No commercial suitability asserted. |
| [Comfy-Org turnaround workflow](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/api_google_nano_banana_create_turnaround_sheet.json) | Example of image-input turnaround views. Its specific model, prompts and workflow are not our provider contract and are not copied or executed. |

Before future adoption: pin the reviewed revision, inspect implementation and all licenses/weights/service terms, review child-data retention/consent/deletion and run an owner-approved synthetic pilot. A permissive repository license would not automatically license every dependency, model or photograph.

## Provider-independent responsibilities

| Concept | Future boundary |
| --- | --- |
| Character | Stable identity across books; not identified by name alone |
| CharacterProfile | Descriptive identity attributes, separate from transient clothing/pose/scene |
| CharacterVersion | Immutable, approved profile/reference version; a later change does not silently alter older books |
| BookCharacter | Book-specific cast role and snapshot of the chosen version |
| CharacterReferenceSheet | Approved set of labeled views/expressions for one character version; not a claim that a guessed view is accurate |
| ReferenceRegistry | Metadata and approved resource references with stable IDs, version ownership and provenance |
| ReferenceSelector | Chooses eligible references for the scene, cast and provider capabilities; never substitutes another child's reference |
| StyleProfile | Versioned style constraints and compatible approved samples, independent of provider/model names |
| SceneComposer | Combines scene intent, cast placement/scale, versioned style and selected references into an illustration request |
| ImageProvider | Adapter exposes actual input capabilities/limits and maps the request to a selected provider; SDK types remain behind the adapter |
| ConsistencyReview | Records per-character acceptance/problems for a generated scene; stops series on identity swaps and supports controlled corrections |

## Reference identity and selection

Each reference needs a stable referenceId, characterId/characterVersionId, view angle, purpose, approved status, source/provenance and resource identity. Angle and purpose are separate: a profile may serve identity, pose or costume validation. A sheet is a collection, not a substitute for explicit labels on individual views.

Selection considers all BookCharacters in the scene, intended angle, action, shot scale, occlusion and provider support for multiple images, labels or regions. The result must retain the mapping between every chosen reference and its character version. When capabilities are insufficient or required approved views are absent, return an explicit unsupported/needs-review outcome; do not silently omit a character or invent an approved reference.

Future books bind snapshots of approved versions. Growing older or changing style produces a reviewed new version; previous books remain reproducible within documented provider/resource retention limits. Real-photo storage, access, retention and deletion need their own approved Auth/storage/privacy design before implementation. No biometric search or model training is implied.

## Text and images remain separate

Story text belongs to the story/editor model; artBrief and references describe only illustrations. ImageProvider must not render the book's body text into generated images. A later layout mechanism overlays typography independently. Current sample SVGs likewise contain no narrative text or personalized names.

GenerationJob/Attempt, usage, estimates and idempotency are future accounting boundaries described in [Studio architecture](studio-story-engine.md). Consistency review and paid retries must eventually feed that accounting. No such mechanism is implemented now.
