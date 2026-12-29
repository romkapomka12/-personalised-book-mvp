import { z } from 'zod';
import { getLayout, SQUARE_24 } from './layout';

export const CAST_ROLES = ['lead', 'partner', 'helper'] as const;
export const STORY_LIMITS = { pageText: 320, artBrief: 1000 } as const;
const id = z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/);
const shortText = (max: number) => z.string().trim().min(1).max(max)
  .refine((value) => !/\{\{|\}\}|\$\{/.test(value), 'UNRESOLVED_VARIABLE');
export const pageTextSchema = shortText(STORY_LIMITS.pageText);
export const artBriefSchema = shortText(STORY_LIMITS.artBrief);
export const templateIdSchema = z.enum(['big-machines', 'farm-mystery']);
export const heroSchema = z.object({
  id: z.string().uuid(), displayName: shortText(60), age: z.number().int().min(3).max(8),
  gender: z.enum(['boy', 'girl']), role: z.enum(CAST_ROLES),
}).strict();
const heroes = z.array(heroSchema).min(1).max(CAST_ROLES.length).superRefine((cast, ctx) => {
  if (new Set(cast.map((hero) => hero.id)).size !== cast.length) ctx.addIssue({ code: 'custom', message: 'DUPLICATE_HERO_ID' });
  if (cast.some((hero, index) => hero.role !== CAST_ROLES[index])) ctx.addIssue({ code: 'custom', message: 'INVALID_CAST_ROLES' });
});
export const dedicationSchema = z.object({
  recipient: z.string().trim().max(100).default(''), wish: z.string().trim().max(320).default(''),
  author: z.string().trim().max(100).default(''),
  date: z.union([z.literal(''), z.string().regex(/^[0-9]{4}$/), z.iso.date()])
    .refine((value) => !value.startsWith('0000'), 'INVALID_CALENDAR_YEAR').default(''),
}).strict();
const sharedBrief = {
  locale: z.literal('uk'), heroes, layoutId: z.literal(SQUARE_24.id),
  styleId: z.enum(['warm', 'forest', 'terracotta']), titleOverride: z.string().trim().max(100).default(''),
  dedication: dedicationSchema,
};
export const storyBriefSchema = z.discriminatedUnion('mode', [
  z.object({ ...sharedBrief, mode: z.literal('template'), templateId: templateIdSchema, templateVersion: z.literal(1) }).strict(),
  z.object({ ...sharedBrief, mode: z.literal('creative'), idea: shortText(500), setting: shortText(100), tone: z.enum(['curious', 'playful', 'calm']) }).strict(),
]);
export const sceneSchema = z.object({
  id, beat: shortText(100), heroIds: z.array(z.string().uuid()).min(1).max(CAST_ROLES.length),
  text: pageTextSchema, artBrief: artBriefSchema, sampleAssetId: id,
}).strict();
export const storyPlanSchema = z.object({
  schemaVersion: z.literal(1), layoutId: z.literal(SQUARE_24.id),
  source: z.discriminatedUnion('provider', [
    z.object({ provider: z.literal('template'), version: z.literal(1), templateId: templateIdSchema, templateVersion: z.literal(1) }).strict(),
    z.object({ provider: z.literal('mock'), version: z.literal(1), demo: z.literal(true) }).strict(),
  ]),
  title: shortText(100), coverAssetId: id,
  intro: z.object({ text: pageTextSchema, sampleAssetId: id }).strict(),
  scenes: z.array(sceneSchema),
}).strict().superRefine((plan, ctx) => {
  const layout = getLayout(plan.layoutId);
  if (plan.scenes.length !== layout.sceneCount) ctx.addIssue({ code: 'custom', message: 'INVALID_SCENE_COUNT' });
  if (new Set(plan.scenes.map((scene) => scene.id)).size !== plan.scenes.length) ctx.addIssue({ code: 'custom', message: 'DUPLICATE_SCENE_ID' });
  if (plan.scenes.some((scene) => new Set(scene.heroIds).size !== scene.heroIds.length)) ctx.addIssue({ code: 'custom', message: 'DUPLICATE_SCENE_HERO' });
});
const pageBase = { id, ordinal: z.number().int().positive() };
export const pageSchema = z.discriminatedUnion('kind', [
  z.object({ ...pageBase, kind: z.literal('intro') }).strict(),
  z.object({ ...pageBase, kind: z.literal('storyText'), sceneId: id }).strict(),
  z.object({ ...pageBase, kind: z.literal('storyArt'), sceneId: id }).strict(),
  z.object({ ...pageBase, kind: z.literal('dedication') }).strict(),
]);
export const bookSchema = z.object({
  schemaVersion: z.literal(1), id: z.string().uuid(), revision: z.number().int().positive(),
  composedBrief: storyBriefSchema, plan: storyPlanSchema, pages: z.array(pageSchema),
}).strict();

export type HeroInput = z.infer<typeof heroSchema>;
export type StoryBrief = z.infer<typeof storyBriefSchema>;
export type StoryPlan = z.infer<typeof storyPlanSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type Book = z.infer<typeof bookSchema>;
export type Page = z.infer<typeof pageSchema>;
export type ReaderPosition = { kind: 'cover' } | { kind: 'page'; ordinal: number };
