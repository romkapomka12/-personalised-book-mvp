import { STORY_LIMITS, type HeroInput } from '@/domain/story/contracts';
import type { ActorRef, EpisodeBlock, Fragment } from '@/content/stories/editorial';

export function renderFragments(fragments: readonly Fragment[], heroes: readonly HeroInput[]) {
  const used = new Set<string>();
  const genderActors = new Set<string>();
  const actor = (ref: ActorRef) => {
    const hero = heroes.find((item) => item.role === ref.role)
      ?? (ref.fallback ? heroes.find((item) => item.role === ref.fallback) : undefined);
    if (!hero) throw new Error('MISSING_EDITORIAL_ACTOR');
    return hero;
  };
  const visit = (parts: readonly Fragment[]): string => parts.map((part): string => {
    if (typeof part === 'string') return part;
    if (part.kind === 'cast') return visit(heroes.length >= part.minimum ? part.yes : part.no);
    const hero = actor(part.actor);
    if (part.kind === 'name') { used.add(hero.id); return hero.displayName; }
    // Gender tokens alone cannot establish a visible scene participant.
    genderActors.add(hero.id);
    return part[hero.gender];
  }).join('');
  const text = visit(fragments);
  if ([...genderActors].some((id) => !used.has(id))) throw new Error('UNNAMED_EDITORIAL_ACTOR');
  return { text, heroIds: heroes.filter((hero) => used.has(hero.id)).map((hero) => hero.id) };
}

export function renderEpisode(episode: EpisodeBlock, heroes: readonly HeroInput[], band: 'young' | 'older') {
  const variant = episode.text[band];
  const full = renderFragments(variant.full, heroes);
  const short = renderFragments(variant.short, heroes);
  if (full.heroIds.join() !== short.heroIds.join()) throw new Error('EDITORIAL_CAST_MISMATCH');
  const usedShort = full.text.length > STORY_LIMITS.pageText;
  const result = usedShort ? short : full;
  if (!result.text.trim() || result.text.length > STORY_LIMITS.pageText) throw new Error('EDITORIAL_TEXT_DOES_NOT_FIT');
  return { ...result, usedShort };
}
