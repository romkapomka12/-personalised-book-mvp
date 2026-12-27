import { STORY_LIMITS, storyBriefSchema, type HeroInput, type StoryBrief, type StoryPlan } from '@/domain/story/contracts';
import { templates, type StoryTemplate } from '@/content/stories/uk/templates';
import { hasSampleAsset } from '@/content/stories/sample-assets';
import { validateStoryPlan } from '@/domain/story/validate-book';
import { checkCancellation, type StoryProvider } from './story-provider';

function contribution(hero: HeroInput, action: string) { return `${hero.displayName} ${action}.`; }

export class TemplateProvider implements StoryProvider {
  async compose(input: StoryBrief, signal: AbortSignal): Promise<StoryPlan> {
    checkCancellation(signal);
    const brief = storyBriefSchema.parse(input);
    if (brief.mode !== 'template') throw new Error('PROVIDER_MODE_MISMATCH');
    const template: StoryTemplate = templates[brief.templateId];
    if (template.version !== brief.templateVersion) throw new Error('UNKNOWN_TEMPLATE_VERSION');
    const young = Math.min(...brief.heroes.map((hero) => hero.age)) < 5;
    const castSize = brief.heroes.length as 1 | 2 | 3;
    const plan: StoryPlan = {
      schemaVersion: 1, layoutId: brief.layoutId,
      source: { provider: 'template', version: 1, templateId: brief.templateId, templateVersion: template.version },
      title: template.title, coverAssetId: `${template.assetPrefix}-cover`,
      intro: { text: template.intro, sampleAssetId: `${template.assetPrefix}-intro` },
      scenes: template.episodes.map((episode, index) => {
        const actors = episode.actors[castSize].map((role) => brief.heroes.find((hero) => hero.role === role)!);
        const actions = actors.map((hero) => contribution(hero, index === template.episodes.length - 1
          ? template.closingActions[hero.role] : episode.action[hero.gender]));
        let narrative = young ? episode.young : episode.older;
        // A reviewed short block accommodates long names; never truncate a name/action.
        if ([narrative, ...actions].join(' ').length > STORY_LIMITS.pageText) narrative = episode.young;
        return {
          id: `${template.assetPrefix}-${episode.id}`, beat: episode.beat, heroIds: actors.map((hero) => hero.id),
          text: [narrative, ...actions].join(' '),
          artBrief: episode.artBrief, sampleAssetId: `${template.assetPrefix}-${episode.id}`,
        };
      }),
    };
    // Yield once so a superseding operation can abort before result publication.
    await Promise.resolve();
    checkCancellation(signal);
    return validateStoryPlan(plan, brief, hasSampleAsset);
  }
}
