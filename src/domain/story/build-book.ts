import { storyBriefSchema, type Book, type Page, type StoryBrief } from './contracts';
import { getLayout, sceneOrdinals } from './layout';
import { validateBook, validateStoryPlan, type AssetExists } from './validate-book';

// Caller owns UUID creation; pure domain code has no clock or browser dependency.
export function buildBook(input: unknown, inputBrief: StoryBrief, bookId: string, assetExists: AssetExists): Book {
  const brief = storyBriefSchema.parse(inputBrief);
  const plan = validateStoryPlan(input, brief, assetExists);
  const layout = getLayout(brief.layoutId);
  const pages: Page[] = [{ id: 'intro', ordinal: layout.introOrdinal, kind: 'intro' }];
  plan.scenes.forEach((scene, index) => {
    const ordinals = sceneOrdinals(index, layout.id);
    pages.push({ id: `${scene.id}-text`, ordinal: ordinals.text, kind: 'storyText', sceneId: scene.id },
      { id: `${scene.id}-art`, ordinal: ordinals.art, kind: 'storyArt', sceneId: scene.id });
  });
  pages.push({ id: 'dedication', ordinal: layout.dedicationOrdinal, kind: 'dedication' });
  return validateBook({ schemaVersion: 1, id: bookId, revision: 1, composedBrief: brief, plan, pages }, assetExists);
}
