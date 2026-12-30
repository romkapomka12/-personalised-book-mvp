import { z } from 'zod';
import { CAST_ROLES, storyBriefSchema, type StoryBrief } from '@/domain/story/contracts';

// In-progress form values may be incomplete; compose uses the stricter domain schema.
export const draftInputSchema = z.object({
  mode: z.enum(['template', 'creative']), locale: z.literal('uk'), layoutId: z.literal('square-24-v1'),
  heroes: z.array(z.object({ id: z.string().uuid(), displayName: z.string().max(60),
    age: z.number().int().min(3).max(8), gender: z.enum(['boy', 'girl']), role: z.enum(CAST_ROLES),
  }).strict()).min(1).max(3),
  styleId: z.enum(['warm', 'forest', 'terracotta']), templateId: z.enum(['big-machines', 'farm-mystery']),
  idea: z.string().max(500), setting: z.string().max(100), tone: z.enum(['curious', 'playful', 'calm']),
  titleOverride: z.string().max(100),
  dedication: z.object({ recipient: z.string().max(100), wish: z.string().max(320),
    author: z.string().max(100), date: z.string().max(10),
  }).strict(),
}).strict().superRefine((input, ctx) => {
  if (new Set(input.heroes.map((hero) => hero.id)).size !== input.heroes.length ||
    input.heroes.some((hero, i) => hero.role !== CAST_ROLES[i])) ctx.addIssue({ code: 'custom', message: 'INVALID_CAST' });
});
export type DraftInput = z.infer<typeof draftInputSchema>;
export function newHero(index: number): DraftInput['heroes'][number] {
  return { id: crypto.randomUUID(), displayName: '', age: 5, gender: 'girl', role: CAST_ROLES[index] };
}
export function freshInput(): DraftInput {
  return { mode: 'template', locale: 'uk', layoutId: 'square-24-v1', heroes: [newHero(0)], styleId: 'warm',
    templateId: 'big-machines', idea: '', setting: '', tone: 'curious', titleOverride: '',
    dedication: { recipient: '', wish: '', author: '', date: '' } };
}
export function toStoryBrief(value: DraftInput): StoryBrief {
  const input = draftInputSchema.parse(value);
  const common = { locale: input.locale, layoutId: input.layoutId, heroes: input.heroes,
    styleId: input.styleId, titleOverride: input.titleOverride, dedication: input.dedication };
  return storyBriefSchema.parse(input.mode === 'template'
    ? { ...common, mode: 'template', templateId: input.templateId, templateVersion: 1 }
    : { ...common, mode: 'creative', idea: input.idea, setting: input.setting, tone: input.tone });
}
export function compositionKey(brief: StoryBrief): string {
  // Metadata/style-only changes do not compose another story.
  const { titleOverride: _title, dedication: _dedication, styleId: _style, ...content } = brief;
  void _title; void _dedication; void _style;
  return JSON.stringify(content);
}
