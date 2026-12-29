import { STORY_LIMITS, storyBriefSchema, type StoryBrief, type StoryPlan } from '@/domain/story/contracts';
import { creativeDemo } from '@/content/stories/uk/creative';
import { hasSampleAsset } from '@/content/stories/sample-assets';
import { validateStoryPlan } from '@/domain/story/validate-book';
import { checkCancellation, type StoryProvider } from './story-provider';

export type MockOptions = { latencyMs?: number; failure?: 'error' | 'malformed' | 'timeout' };

function wait(ms: number, signal: AbortSignal): Promise<void> {
  checkCancellation(signal);
  return new Promise((resolve, reject) => {
    const abort = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); reject(new Error('COMPOSITION_ABORTED')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, ms);
    signal.addEventListener('abort', abort, { once: true });
  });
}

export class MockProvider implements StoryProvider {
  constructor(private readonly options: MockOptions = {}) {
    if (!Number.isFinite(options.latencyMs ?? 0) || (options.latencyMs ?? 0) < 0 || (options.latencyMs ?? 0) > 5000) throw new Error('INVALID_MOCK_LATENCY');
  }

  async compose(input: StoryBrief, signal: AbortSignal): Promise<StoryPlan> {
    checkCancellation(signal);
    const brief = storyBriefSchema.parse(input);
    if (brief.mode !== 'creative') throw new Error('PROVIDER_MODE_MISMATCH');
    await wait(this.options.latencyMs ?? 0, signal);
    checkCancellation(signal);
    if (this.options.failure === 'error') throw new Error('MOCK_PROVIDER_FAILED');
    if (this.options.failure === 'timeout') throw new Error('MOCK_TIMEOUT');
    const plan: StoryPlan = {
      schemaVersion: 1, layoutId: brief.layoutId, source: { provider: 'mock', version: 1, demo: true },
      title: creativeDemo.title, coverAssetId: 'creative-sample',
      intro: { text: creativeDemo.intro, sampleAssetId: 'creative-sample' },
      scenes: creativeDemo.beats.map(([beat, text, action], index) => {
        const actors = index === creativeDemo.beats.length - 1 ? brief.heroes : [brief.heroes[index % brief.heroes.length]];
        const actions = actors.map((hero) => `${hero.displayName} ${action}.`).join(' ');
        let narrative = `${index === 0 ? `Місце пригоди: ${brief.setting}. ` : ''}${text}`;
        if (`${narrative} ${actions}`.length > STORY_LIMITS.pageText && index === creativeDemo.beats.length - 1) narrative = creativeDemo.closingShort;
        return {
          id: `creative-${index + 1}`, beat, heroIds: actors.map((hero) => hero.id),
          text: `${narrative} ${actions}`,
          artBrief: `${index === 0 ? `Задум: ${brief.idea}. Місце: ${brief.setting}. ` : ''}${beat}. ${creativeDemo.tones[brief.tone]} Статичний технічний зразок; фото не використовується.`,
          sampleAssetId: 'creative-sample',
        };
      }),
    };
    if (this.options.failure === 'malformed') plan.scenes.pop();
    return validateStoryPlan(plan, brief, hasSampleAsset);
  }
}
