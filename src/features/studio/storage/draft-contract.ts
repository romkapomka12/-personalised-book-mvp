import { z } from 'zod';
import { bookSchema } from '@/domain/story/contracts';
import { validateBook } from '@/domain/story/validate-book';
import { hasSampleAsset } from '@/content/stories/sample-assets';
import { draftInputSchema } from '../state/draft-input';

export const DRAFT_KEY = 'yis:studio:draft:v1';
export const MAX_DRAFT_CHARS = 250_000;
export const draftV1Schema = z.object({
  schemaVersion: z.literal(1), updatedAt: z.iso.datetime(), brief: draftInputSchema,
  book: bookSchema.nullable(), overridesBySceneId: z.object({}).strict(),
  step: z.number().int().min(0).max(3),
  readerPosition: z.object({ kind: z.literal('cover') }).strict(),
}).strict().superRefine((draft, ctx) => {
  if (draft.step === 3 && !draft.book) ctx.addIssue({ code: 'custom', message: 'RESULT_REQUIRES_BOOK' });
  if (draft.book) {
    try { validateBook(draft.book, hasSampleAsset); }
    catch { ctx.addIssue({ code: 'custom', message: 'INVALID_DRAFT_BOOK' }); }
  }
});
export type DraftV1 = z.infer<typeof draftV1Schema>;
