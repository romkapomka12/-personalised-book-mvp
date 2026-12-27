import { describe, expect, it } from 'vitest';
import { heroSchema, storyBriefSchema, storyPlanSchema } from '../../../src/domain/story/contracts';
import { getLayout, sceneOrdinals, SQUARE_24 } from '../../../src/domain/story/layout';
import { TemplateProvider } from '../../../src/providers/story/template-provider';
import { brief, cast, creative, signal } from './fixtures';

describe('Studio input boundary', () => {
  it('accepts both modes, same names with distinct IDs, and mixed ages', () => {
    const b = brief(3);
    b.heroes.forEach((hero, i) => { hero.displayName = 'Марія-Анна'; hero.age = 3 + i; });
    expect(storyBriefSchema.safeParse(b).success).toBe(true);
    expect(storyBriefSchema.safeParse(creative()).success).toBe(true);
  });
  it.each([0, 4])('rejects cast size %s', (count) => {
    expect(storyBriefSchema.safeParse({ ...brief(), heroes: Array.from({ length: count }, () => cast()[0]) }).success).toBe(false);
  });
  it.each([2, 9, 4.5])('rejects age %s', (age) => {
    expect(heroSchema.safeParse({ ...cast()[0], age }).success).toBe(false);
  });
  it('rejects duplicate identity, misplaced roles, empty/overlong names and unresolved variables', () => {
    const b = brief(2); b.heroes[1].id = b.heroes[0].id;
    expect(storyBriefSchema.safeParse(b).success).toBe(false);
    for (const change of [{ role: 'helper' }, { displayName: '' }, { displayName: 'Я'.repeat(61) }, { displayName: '{{name}}' }]) {
      expect(storyBriefSchema.safeParse({ ...brief(), heroes: [{ ...cast()[0], ...change }] }).success).toBe(false);
    }
  });
  it('does not accept mixed modes, unknown versions/layouts or arbitrary photograph fields', () => {
    for (const extra of [{ idea: 'mixed branch' }, { templateVersion: 2 }, { layoutId: 'square-20' },
      { photo: 'data:image/png;base64,synthetic' }, { photoUrl: 'blob:synthetic' }, { filename: 'synthetic.png' }]) {
      expect(storyBriefSchema.safeParse({ ...brief(), ...extra }).success).toBe(false);
    }
    expect(heroSchema.safeParse({ ...cast()[0], photo: {} }).success).toBe(false);
  });
  it('validates metadata lengths and real calendar dates without treating it as story generation', () => {
    expect(storyBriefSchema.safeParse({ ...brief(), dedication: { date: '2026-02-30' } }).success).toBe(false);
    expect(storyBriefSchema.safeParse({ ...brief(), dedication: { date: '2026-12-28', wish: 'Разом до нових пригод' } }).success).toBe(true);
    expect(storyBriefSchema.safeParse({ ...brief(), titleOverride: 'А'.repeat(101) }).success).toBe(false);
  });
});

describe('layout-driven structural contract', () => {
  it('rejects unknown layouts and invalid scene indices', () => {
    expect(getLayout(SQUARE_24.id)).toBe(SQUARE_24);
    expect(() => getLayout('other')).toThrow('UNKNOWN_LAYOUT');
    for (const index of [-1, 0.5, SQUARE_24.sceneCount]) expect(() => sceneOrdinals(index, SQUARE_24.id)).toThrow('INVALID_SCENE_INDEX');
  });
  it('rejects malformed provider output before book construction', async () => {
    const plan = await new TemplateProvider().compose(brief(), signal());
    const mutations = [
      { scenes: plan.scenes.slice(1) }, { scenes: [...plan.scenes, plan.scenes[0]] },
      { scenes: plan.scenes.map((scene) => ({ ...scene, id: 'duplicate' })) },
      { scenes: plan.scenes.map((scene) => ({ ...scene, text: '' })) },
      { scenes: plan.scenes.map((scene) => ({ ...scene, text: '{{unresolved}}' })) },
      { scenes: plan.scenes.map((scene) => ({ ...scene, heroIds: [scene.heroIds[0], scene.heroIds[0]] })) },
    ];
    for (const change of mutations) expect(storyPlanSchema.safeParse({ ...plan, ...change }).success).toBe(false);
  });
});
