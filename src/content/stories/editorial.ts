import type { HeroInput } from '@/domain/story/contracts';

export type EditorialRole = HeroInput['role'];
export type ActorRef = Readonly<{ role: EditorialRole; fallback?: EditorialRole }>;
export type Fragment = string
  | Readonly<{ kind: 'name'; actor: ActorRef }>
  | Readonly<{ kind: 'gender'; actor: ActorRef; boy: string; girl: string }>
  | Readonly<{ kind: 'cast'; minimum: 2 | 3; yes: readonly Fragment[]; no: readonly Fragment[] }>;
export type AgeText = Readonly<{ full: readonly Fragment[]; short: readonly Fragment[] }>;
export type EpisodeBlock = {
  id: string; beat: string; artBrief: string;
  text: { young: AgeText; older: AgeText };
};
export type StoryTemplate = {
  version: 1; title: string; assetPrefix: string; intro: string;
  episodes: readonly EpisodeBlock[];
};

// Explicit editorial assignments, not a rotating cast index. For solo stories
// the same child takes these individual actions; optional teamwork is separate.
export const lead: ActorRef = { role: 'lead' };
export const second: ActorRef = { role: 'partner', fallback: 'lead' };
export const third: ActorRef = { role: 'helper', fallback: 'lead' };
export const n = (actor: ActorRef): Fragment => ({ kind: 'name', actor });
export const g = (actor: ActorRef, boy: string, girl: string): Fragment => ({ kind: 'gender', actor, boy, girl });
export const when = (minimum: 2 | 3, yes: readonly Fragment[], no: readonly Fragment[] = []): Fragment => ({ kind: 'cast', minimum, yes, no });
