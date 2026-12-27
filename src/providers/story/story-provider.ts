import type { StoryBrief, StoryPlan } from '@/domain/story/contracts';

export interface StoryProvider {
  compose(brief: StoryBrief, signal: AbortSignal): Promise<StoryPlan>;
}

export function checkCancellation(signal: AbortSignal) {
  if (signal.aborted) throw new Error('COMPOSITION_ABORTED');
}
