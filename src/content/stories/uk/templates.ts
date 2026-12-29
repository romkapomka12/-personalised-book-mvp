// Original Yours in Story prose; no reference PDF/HTML text or template engine.
import { machines } from './machines';
import { farm } from './farm';

export type { EpisodeBlock, StoryTemplate } from '../editorial';
export const templates = { 'big-machines': machines, 'farm-mystery': farm } as const;
