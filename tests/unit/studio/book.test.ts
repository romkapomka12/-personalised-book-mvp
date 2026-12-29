import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildBook } from '../../../src/domain/story/build-book';
import { resolvePosition, resolveSpreads } from '../../../src/domain/story/resolve-spreads';
import { validateBook, validateStoryPlan } from '../../../src/domain/story/validate-book';
import { hasSampleAsset, getSampleAsset, sampleAssets } from '../../../src/content/stories/sample-assets';
import { TemplateProvider } from '../../../src/providers/story/template-provider';
import { brief, bookId, signal } from './fixtures';

async function fixture() {
  const input = brief(3); const plan = await new TemplateProvider().compose(input, signal());
  return { input, plan, book: buildBook(plan, input, bookId, hasSampleAsset) };
}

describe('book references and pagination', () => {
  it('stores text once and creates the correct physical pairs and endpoints', async () => {
    const { book } = await fixture();
    expect(book.pages[0]).toMatchObject({ kind: 'intro', ordinal: 1 });
    expect(book.pages[23]).toMatchObject({ kind: 'dedication', ordinal: 24 });
    for (let i = 0; i < book.plan.scenes.length; i++) {
      expect(book.pages[1 + 2 * i]).toMatchObject({ ordinal: 2 + 2 * i, kind: 'storyText', sceneId: book.plan.scenes[i].id });
      expect(book.pages[2 + 2 * i]).toMatchObject({ ordinal: 3 + 2 * i, kind: 'storyArt', sceneId: book.plan.scenes[i].id });
    }
    expect(book.pages.every((page) => !('text' in page) && !('sampleAssetId' in page))).toBe(true);
  });
  it('resolves fourteen positions without numbering cover or blank halves', () => {
    const spreads = resolveSpreads('square-24-v1');
    expect(spreads).toHaveLength(14);
    expect(spreads[0]).toEqual({ kind: 'cover' });
    expect(spreads[1]).toEqual({ kind: 'interior', left: null, right: 1 });
    expect(spreads[13]).toEqual({ kind: 'interior', left: 24, right: null });
    expect(spreads[resolvePosition({ kind: 'page', ordinal: 8 }, 'square-24-v1')]).toEqual({ kind: 'interior', left: 8, right: 9 });
    expect(resolvePosition({ kind: 'page', ordinal: 9 }, 'square-24-v1')).toBe(resolvePosition({ kind: 'page', ordinal: 8 }, 'square-24-v1'));
    for (const ordinal of [0, 25, 1.5]) expect(() => resolvePosition({ kind: 'page', ordinal }, 'square-24-v1')).toThrow();
  });
  it('rejects inconsistent source, missing contributions, unknown heroes and assets', async () => {
    const { input, plan } = await fixture();
    const unknownHero = structuredClone(plan); unknownHero.scenes[0].heroIds = ['00000000-0000-4000-8000-000000000088'];
    expect(() => validateStoryPlan(unknownHero, input, hasSampleAsset)).toThrow('UNKNOWN_HERO_REFERENCE');
    const missing = structuredClone(plan); missing.scenes.forEach((scene) => { scene.heroIds = [input.heroes[0].id]; });
    expect(() => validateStoryPlan(missing, input, hasSampleAsset)).toThrow('MISSING_HERO_CONTRIBUTION');
    const wrong = structuredClone(plan); if (wrong.source.provider === 'template') wrong.source.templateId = 'farm-mystery';
    expect(() => validateStoryPlan(wrong, input, hasSampleAsset)).toThrow('PLAN_SOURCE_MISMATCH');
    expect(() => validateStoryPlan(plan, input, () => false)).toThrow('UNKNOWN_SAMPLE_ASSET');
  });
  it('rejects dropped/duplicate/reordered pages, wrong types and mismatched scene pairs', async () => {
    const { book } = await fixture();
    const missing = structuredClone(book); missing.pages.pop();
    const duplicate = structuredClone(book); duplicate.pages[1].id = duplicate.pages[0].id;
    const order = structuredClone(book); [order.pages[1], order.pages[2]] = [order.pages[2], order.pages[1]];
    const type = structuredClone(book); type.pages[0] = { id: 'intro', kind: 'dedication', ordinal: 1 };
    const scene = structuredClone(book); if (scene.pages[1].kind === 'storyText') scene.pages[1].sceneId = book.plan.scenes[1].id;
    for (const broken of [missing, duplicate, order, type, scene]) expect(() => validateBook(broken, hasSampleAsset)).toThrow();
  });
  it('holds independent snapshots and does not rebuild story content for presentation metadata', async () => {
    const { input, plan, book } = await fixture();
    input.heroes[0].displayName = 'Змінене ім’я'; plan.scenes[0].text = 'Змінений текст';
    expect(book.composedBrief.heroes[0].displayName).toBe('Яся');
    expect(book.plan.scenes[0].text).not.toBe('Змінений текст');
    const metadata = structuredClone(book);
    metadata.composedBrief.titleOverride = 'Наша книга'; metadata.composedBrief.dedication.wish = 'До нових пригод';
    expect(validateBook(metadata, hasSampleAsset).plan).toEqual(book.plan);
  });
});

describe('replaceable technical sample registry', () => {
  it('resolves every original asset and contains no remote resources or executable SVG', () => {
    for (const [id, asset] of Object.entries(sampleAssets)) {
      expect(getSampleAsset(id)).toBe(asset);
      expect(asset.technicalDemo).toBe(true);
      expect(asset.width).toBe(600); expect(asset.height).toBe(600);
      const path = resolve('public', asset.src.slice(1));
      expect(existsSync(path)).toBe(true);
      const svg = readFileSync(path, 'utf8');
      expect(svg).not.toMatch(/<script|<foreignObject|data:image|\b(?:href|onload)=/i);
    }
    expect(hasSampleAsset('toString')).toBe(false);
    expect(() => getSampleAsset('missing')).toThrow('UNKNOWN_SAMPLE_ASSET');
  });
});
