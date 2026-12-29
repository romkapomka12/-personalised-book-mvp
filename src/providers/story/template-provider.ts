import { storyBriefSchema, type StoryBrief, type StoryPlan } from '@/domain/story/contracts';
import { templates, type StoryTemplate } from '@/content/stories/uk/templates';
import { hasSampleAsset } from '@/content/stories/sample-assets';
import { validateStoryPlan } from '@/domain/story/validate-book';
import { checkCancellation, type StoryProvider } from './story-provider';
import { renderEpisode } from './render-editorial';

export class TemplateProvider implements StoryProvider {
  async compose(input: StoryBrief, signal: AbortSignal): Promise<StoryPlan> {
    checkCancellation(signal);
    const brief = storyBriefSchema.parse(input);
    if (brief.mode !== 'template') throw new Error('PROVIDER_MODE_MISMATCH');
    const template: StoryTemplate = templates[brief.templateId];
    if (template.version !== brief.templateVersion) throw new Error('UNKNOWN_TEMPLATE_VERSION');
    const band = Math.min(...brief.heroes.map((hero) => hero.age)) < 5 ? 'young' : 'older';
    const plan: StoryPlan = {
      schemaVersion: 1, layoutId: brief.layoutId,
      source: { provider: 'template', version: 1, templateId: brief.templateId, templateVersion: template.version },
      title: template.title, coverAssetId: `${template.assetPrefix}-cover`,
      intro: { text: template.intro, sampleAssetId: `${template.assetPrefix}-intro` },
      scenes: template.episodes.map((episode) => {
        const rendered = renderEpisode(episode, brief.heroes, band);
        const actors = brief.heroes.filter((hero) => rendered.heroIds.includes(hero.id));
        return {
          id: `${template.assetPrefix}-${episode.id}`, beat: episode.beat, heroIds: rendered.heroIds,
          text: rendered.text,
          artBrief: `${episode.artBrief} Кількість дітей: ${actors.length}. Учасники: ${actors.map((hero) => `${hero.role}: ${hero.displayName} [${hero.id}]`).join('; ')}. Інших дітей у кадрі немає.`,
          sampleAssetId: `${template.assetPrefix}-${episode.id}`,
        };
      }),
    };
    // Yield once so a superseding operation can abort before result publication.
    await Promise.resolve();
    checkCancellation(signal);
    return validateStoryPlan(plan, brief, hasSampleAsset);
  }
}
