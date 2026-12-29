import { describe, expect, it } from 'vitest';
import { TemplateProvider } from '../../../src/providers/story/template-provider';
import { hasSampleAsset } from '../../../src/content/stories/sample-assets';
import { buildBook } from '../../../src/domain/story/build-book';
import { brief, bookId, signal } from './fixtures';

const cases = (['big-machines', 'farm-mystery'] as const).flatMap((template) =>
  [1, 2, 3].flatMap((count) => [3, 6].map((age) => ({ template, count, age }))));

describe('original editorial templates', () => {
  it.each(cases)('$template / $count heroes / age $age', async ({ template, count, age }) => {
    const input = brief(count, age, template);
    const plan = await new TemplateProvider().compose(input, signal());
    const book = buildBook(plan, input, bookId, hasSampleAsset);
    expect(book.pages).toHaveLength(24);
    expect(plan.scenes).toHaveLength(11);
    for (const hero of input.heroes) {
      expect(plan.scenes.some((scene) => scene.text.includes(hero.displayName) && scene.heroIds.includes(hero.id))).toBe(true);
      expect(plan.scenes.at(-1)?.heroIds).toContain(hero.id);
    }
    expect(new Set(book.pages.map((page) => page.id)).size).toBe(24);
    expect(await new TemplateProvider().compose(input, signal())).toEqual(plan);
  });
  it('materializes all twelve complete texts as a reviewable editorial baseline, not owner sign-off', async () => {
    const sections = ['# Studio editorial baseline\n\nEditorial revision 1: integrated typed fragments, shared scenes and age-specific compact variants. Owner editorial review is pending. Twelve layout/cast/age combinations; changes require explicit snapshot update and editorial review.\n'];
    for (const { template, count, age } of cases) {
      const plan = await new TemplateProvider().compose(brief(count, age, template), signal());
      sections.push(`## ${plan.title} / ${count} / ${age < 5 ? '3-4' : '5-8'}\n\n${plan.intro.text}\n`);
      plan.scenes.forEach((scene, index) => sections.push(`### ${index + 1}. ${scene.beat}\n\n${scene.text}\n`));
    }
    await expect(sections.join('\n')).toMatchFileSnapshot('../../fixtures/studio/editorial-review.md');
  });
  it('selects the youngest audience variant for mixed ages', async () => {
    const mixed = brief(3, 8); mixed.heroes[1].age = 3;
    const plan = await new TemplateProvider().compose(mixed, signal());
    const younger = await new TemplateProvider().compose(brief(3, 3), signal());
    expect(plan.scenes.map((scene) => scene.text)).toEqual(younger.scenes.map((scene) => scene.text));
  });
  it('checks every gender combination for one to three roles', async () => {
    for (const template of ['big-machines', 'farm-mystery'] as const) for (const count of [1, 2, 3]) {
      for (let mask = 0; mask < 2 ** count; mask++) {
        const input = brief(count, 6, template);
        input.heroes.forEach((hero, i) => { hero.gender = mask & (1 << i) ? 'girl' : 'boy'; });
        const plan = await new TemplateProvider().compose(input, signal());
        expect(plan.scenes.every((scene) => scene.text.length <= 320)).toBe(true);
        const forms = template === 'big-machines' ? ['знайшов', 'знайшла'] : ['помітив', 'помітила'];
        expect(plan.scenes[0].text).toContain(forms[input.heroes[0].gender === 'girl' ? 1 : 0]);
      }
    }
  });
  it.each(['Яся', 'Лев', 'Марія-Анна', 'Лук’ян', 'Анна Марія'])('preserves name %s for three distinct heroes', async (name) => {
    const input = brief(3); input.heroes.forEach((hero) => { hero.displayName = name; });
    const plan = await new TemplateProvider().compose(input, signal());
    expect(plan.scenes.at(-1)?.text.split(name)).toHaveLength(4);
    expect(new Set(plan.scenes.at(-1)?.heroIds).size).toBe(3);
  });
  it('fits legal maximum-length names without dropping a hero', async () => {
    for (const template of ['big-machines', 'farm-mystery'] as const) {
      const input = brief(3, 6, template); input.heroes.forEach((hero) => { hero.displayName = 'Я'.repeat(60); });
      const plan = await new TemplateProvider().compose(input, signal());
      expect(plan.scenes.every((scene) => scene.text.length <= 320)).toBe(true);
      expect(plan.scenes.at(-1)?.heroIds).toHaveLength(3);
    }
  });
});
