import type { StoryBrief } from '@/domain/story/contracts';
import { MockProvider, type MockOptions } from './mock-provider';
import { TemplateProvider } from './template-provider';
import type { StoryProvider } from './story-provider';

// Explicit allowlist. There is no paid-provider adapter or fallback.
export function getStoryProvider(mode: StoryBrief['mode'], mockOptions?: MockOptions): StoryProvider {
  if (mode === 'template') return new TemplateProvider();
  if (mode === 'creative') return new MockProvider(mockOptions);
  throw new Error('UNKNOWN_STORY_PROVIDER');
}
