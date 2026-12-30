import { describe, expect, it } from 'vitest';
import { LocalDraftRepository } from '../../../src/features/studio/storage/local-draft-repository';
import { DRAFT_KEY, draftV1Schema, type DraftV1 } from '../../../src/features/studio/storage/draft-contract';
import { compositionKey, freshInput, toStoryBrief } from '../../../src/features/studio/state/draft-input';
import { buildBook } from '../../../src/domain/story/build-book';
import { hasSampleAsset } from '../../../src/content/stories/sample-assets';
import { TemplateProvider } from '../../../src/providers/story/template-provider';
import { brief, bookId, signal } from './fixtures';

const draft = (): DraftV1 => ({ schemaVersion: 1, updatedAt: '2026-12-29T12:00:00.000Z', brief: freshInput(),
  book: null, overridesBySceneId: {}, step: 1, readerPosition: { kind: 'cover' } });
function setup() {
  const data = new Map<string, string>(); let failWrite = false;
  const store = { getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { if (failWrite) throw new Error('quota'); data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); } };
  return { data, store, repo: new LocalDraftRepository(() => store), quota: () => { failWrite = true; } };
}
describe('text-only draft contract', () => {
  it('preserves incomplete fields while compose still rejects them', () => {
    const value = draft(); value.brief.dedication.date = '2026-';
    expect(draftV1Schema.safeParse(value).success).toBe(true);
    expect(() => toStoryBrief(value.brief)).toThrow();
    expect(draftV1Schema.safeParse({ ...value, step: 3 }).success).toBe(false);
  });
  it('round-trips a real book and rejects corrupted page references', async () => {
    const input = brief(); const plan = await new TemplateProvider().compose(input, signal());
    const value = draft(); value.book = buildBook(plan, input, bookId, hasSampleAsset); value.step = 3;
    expect(draftV1Schema.parse(JSON.parse(JSON.stringify(value))).book?.pages).toHaveLength(24);
    value.book.pages.pop(); expect(draftV1Schema.safeParse(value).success).toBe(false);
  });
  it('rejects photo/session fields at every persisted boundary', () => {
    const value = draft();
    for (const extra of [{ photo: 'blob:private' }, { filename: 'private.png' }, { approvals: {} }, { exif: {} }]) {
      expect(draftV1Schema.safeParse({ ...value, ...extra }).success).toBe(false);
      expect(draftV1Schema.safeParse({ ...value, brief: { ...value.brief, ...extra } }).success).toBe(false);
      expect(draftV1Schema.safeParse({ ...value, brief: { ...value.brief, heroes: [{ ...value.brief.heroes[0], ...extra }] } }).success).toBe(false);
    }
  });
  it('excludes title, style and dedication from composition identity', () => {
    const input = brief(); const changed = structuredClone(input);
    changed.titleOverride = 'Наша назва'; changed.styleId = 'forest'; changed.dedication.wish = 'Разом';
    expect(compositionKey(changed)).toBe(compositionKey(input));
    changed.heroes[0].displayName = 'Лев'; expect(compositionKey(changed)).not.toBe(compositionKey(input));
  });
});
describe('local repository failure and conflict boundaries', () => {
  it('reports unavailable removal and never claims inaccessible data was deleted', async () => {
    const repo = new LocalDraftRepository(() => { throw new Error('blocked'); });
    expect(await repo.load()).toEqual({ kind: 'unavailable' });
    expect(await repo.remove()).toBe('unavailable');
  });
  it('preserves the saved copy when removeItem throws', async () => {
    const { data, store } = setup();
    const repo = new LocalDraftRepository(() => ({ ...store, removeItem: () => { throw new Error('remove blocked'); } }));
    await repo.load(); await repo.save(draft()); const before = data.get(DRAFT_KEY);
    expect(await repo.remove()).toBe('unavailable'); expect(data.get(DRAFT_KEY)).toBe(before);
  });
  it('writes only after explicit save, validates and deletes its own key only', async () => {
    const { repo, data } = setup(); data.set('unrelated', 'keep');
    expect(await repo.load()).toEqual({ kind: 'empty' }); expect(data.size).toBe(1);
    expect(await repo.save(draft())).toBe('saved'); expect((await repo.load()).kind).toBe('ready');
    expect(await repo.remove()).toBe('removed'); expect(data.get('unrelated')).toBe('keep');
  });
  it.each(['{broken', JSON.stringify({ schemaVersion: 2 })])('preserves unsupported/corrupt data %s', async (raw) => {
    const { repo, data } = setup(); data.set(DRAFT_KEY, raw);
    expect(['corrupt', 'unsupported']).toContain((await repo.load()).kind);
    expect(await repo.save(draft())).toBe('conflict'); expect(data.get(DRAFT_KEY)).toBe(raw);
    expect(await repo.remove()).toBe('removed');
  });
  it('detects changed and deleted records before autosave or removal; replacement is explicit', async () => {
    const { repo, data } = setup(); await repo.load(); await repo.save(draft());
    const other = JSON.stringify({ ...draft(), updatedAt: '2026-12-29T13:00:00.000Z' }); data.set(DRAFT_KEY, other);
    expect(await repo.save(draft())).toBe('conflict'); expect(await repo.remove()).toBe('conflict'); expect(data.get(DRAFT_KEY)).toBe(other);
    expect(await repo.save(draft(), true)).toBe('saved');
    data.delete(DRAFT_KEY); expect(await repo.save(draft())).toBe('conflict');
  });
  it('reports unavailable/quota and does not claim a failed write persisted', async () => {
    expect(await new LocalDraftRepository(() => { throw new Error('blocked'); }).load()).toEqual({ kind: 'unavailable' });
    const { repo, data, quota } = setup(); await repo.load(); const value = draft();
    await repo.save(value); const old = data.get(DRAFT_KEY); quota(); value.brief.idea = 'Новий текст';
    expect(await repo.save(value)).toBe('unavailable'); expect(data.get(DRAFT_KEY)).toBe(old);
    expect(await repo.save({ ...value, photo: 'private' } as DraftV1)).toBe('invalid');
  });
});
