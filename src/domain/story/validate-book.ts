import { bookSchema, storyBriefSchema, storyPlanSchema, type StoryBrief, type StoryPlan } from './contracts';
import { getLayout, sceneOrdinals } from './layout';

// Registry knowledge is injected. The domain never imports assets, React or I/O.
export type AssetExists = (id: string) => boolean;

export function validateStoryPlan(input: unknown, inputBrief: StoryBrief, assetExists: AssetExists): StoryPlan {
  const brief = storyBriefSchema.parse(inputBrief);
  const plan = storyPlanSchema.parse(input);
  if (plan.layoutId !== brief.layoutId || plan.source.provider !== (brief.mode === 'template' ? 'template' : 'mock')) throw new Error('PLAN_SOURCE_MISMATCH');
  if (brief.mode === 'template' && plan.source.provider === 'template' &&
    (brief.templateId !== plan.source.templateId || brief.templateVersion !== plan.source.templateVersion)) throw new Error('PLAN_SOURCE_MISMATCH');
  const cast = new Set(brief.heroes.map((hero) => hero.id));
  const used = new Set<string>();
  for (const scene of plan.scenes) {
    for (const heroId of scene.heroIds) {
      if (!cast.has(heroId)) throw new Error('UNKNOWN_HERO_REFERENCE');
      used.add(heroId);
    }
    if (!assetExists(scene.sampleAssetId)) throw new Error('UNKNOWN_SAMPLE_ASSET');
  }
  if (used.size !== cast.size) throw new Error('MISSING_HERO_CONTRIBUTION');
  if (!assetExists(plan.intro.sampleAssetId) || !assetExists(plan.coverAssetId)) throw new Error('UNKNOWN_SAMPLE_ASSET');
  return plan;
}

export function validateBook(input: unknown, assetExists: AssetExists) {
  const book = bookSchema.parse(input);
  const { composedBrief: brief, plan, pages } = book;
  validateStoryPlan(plan, brief, assetExists);
  const layout = getLayout(brief.layoutId);
  if (pages.length !== layout.internalPageCount || new Set(pages.map((page) => page.id)).size !== pages.length) throw new Error('INVALID_PAGES');
  if (pages.some((page, index) => page.ordinal !== index + 1)) throw new Error('INVALID_PAGE_ORDER');
  if (pages[layout.introOrdinal - 1]?.kind !== 'intro' || pages[layout.dedicationOrdinal - 1]?.kind !== 'dedication') throw new Error('INVALID_BOOK_ENDS');
  plan.scenes.forEach((scene, index) => {
    const ordinals = sceneOrdinals(index, layout.id);
    const text = pages[ordinals.text - 1];
    const art = pages[ordinals.art - 1];
    if (text?.kind !== 'storyText' || art?.kind !== 'storyArt' || text.sceneId !== scene.id || art.sceneId !== scene.id) throw new Error('INVALID_SCENE_PAGES');
  });
  return book;
}
