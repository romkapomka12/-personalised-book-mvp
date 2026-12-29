import { CAST_ROLES, storyBriefSchema, type HeroInput, type StoryBrief } from '../../../src/domain/story/contracts';

export const bookId = '00000000-0000-4000-8000-000000000099';
export function cast(count = 1, age = 6): HeroInput[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `00000000-0000-4000-8000-00000000000${index + 1}`,
    displayName: ['Яся', 'Лев', 'Лук’ян'][index], age,
    gender: index === 0 ? 'girl' : 'boy', role: CAST_ROLES[index],
  }));
}
export function brief(count = 1, age = 6, templateId: 'big-machines' | 'farm-mystery' = 'big-machines'): StoryBrief {
  return storyBriefSchema.parse({ mode: 'template', locale: 'uk', heroes: cast(count, age), layoutId: 'square-24-v1',
    styleId: 'warm', titleOverride: '', dedication: { recipient: '', wish: '', author: '', date: '' }, templateId, templateVersion: 1 });
}
export function creative(count = 1): StoryBrief {
  const base = brief(count);
  // Build the union branch explicitly; template fields cannot leak across modes.
  return storyBriefSchema.parse({ locale: base.locale, heroes: base.heroes, layoutId: base.layoutId,
    styleId: base.styleId, titleOverride: '', dedication: base.dedication,
    mode: 'creative', idea: 'Спільний лист для вітру', setting: 'сад біля дому', tone: 'curious' });
}
export const signal = () => new AbortController().signal;
