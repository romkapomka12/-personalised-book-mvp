import { describe, expect, it } from 'vitest';
import { templates } from '../../../src/content/stories/uk/templates';
import { g, n, when, lead, second, type EpisodeBlock } from '../../../src/content/stories/editorial';
import { renderEpisode, renderFragments } from '../../../src/providers/story/render-editorial';
import { TemplateProvider } from '../../../src/providers/story/template-provider';
import { dedicationSchema } from '../../../src/domain/story/contracts';
import { brief, cast, signal } from './fixtures';

describe('strict dedication dates', () => {
  it.each(['', '2026', '0001', '9999', '2024-02-29', '2026-12-29'])('accepts %s', (date) => {
    expect(dedicationSchema.parse({ date }).date).toBe(date);
  });
  it.each(['26', '202', '20260', '0000', '0000-01-01', ' 2026', '2026 ', '２０２６', '2026-2-01',
    '2026-02', '2026-02-29', '2026-04-31', '2026-12-29T00:00:00Z', '2026/12/29'])('rejects %s', (date) => {
    expect(dedicationSchema.safeParse({ date }).success).toBe(false);
  });
});

describe('typed editorial fragments', () => {
  it('renders names at different positions, explicit solo fallback and correct gender', () => {
    const heroes = cast(2);
    expect(renderFragments(['— Я ', g(second, 'готовий', 'готова'), ', — каже ', n(second), '.'], heroes))
      .toEqual({ text: '— Я готовий, — каже Лев.', heroIds: [heroes[1].id] });
    heroes[1].gender = 'girl';
    expect(renderFragments([n(second), ' ', g(second, 'певен', 'певна'), '.'], heroes).text).toBe('Лев певна.');
    expect(renderFragments([n(second)], cast(1)).text).toBe('Яся');
    expect(renderFragments([when(2, ['Разом: ', n(lead), ' і ', n(second)], [n(lead), ' досліджує'])], cast(1)).text).toBe('Яся досліджує');
  });
  it('rejects undeclared/missing actors and cast changes in short variants', () => {
    expect(() => renderFragments([n({ role: 'helper' })], cast(1))).toThrow('MISSING_EDITORIAL_ACTOR');
    expect(() => renderFragments([g(second, 'готовий', 'готова')], cast(2))).toThrow('UNNAMED_EDITORIAL_ACTOR');
    const broken: EpisodeBlock = { ...templates['big-machines'].episodes[0], text: {
      young: { full: [n(lead), n(second)], short: [n(lead)] },
      older: { full: ['x'.repeat(321), n(lead)], short: ['x'.repeat(321), n(lead)] },
    } };
    expect(() => renderEpisode(broken, cast(2), 'young')).toThrow('EDITORIAL_CAST_MISMATCH');
    expect(() => renderEpisode(broken, cast(1), 'older')).toThrow('EDITORIAL_TEXT_DOES_NOT_FIT');
  });
});

describe.each(['big-machines', 'farm-mystery'] as const)('%s editorial behavior', (templateId) => {
  it.each([2, 3])('contains at least three shared scenes before the finale for %s heroes', async (count) => {
    for (const age of [3, 6]) {
      const input = brief(count, age, templateId);
      const plan = await new TemplateProvider().compose(input, signal());
      expect(plan.scenes.slice(0, -1).filter((scene) => scene.heroIds.length === count).length).toBeGreaterThanOrEqual(3);
      for (const scene of plan.scenes) {
        const actual = input.heroes.filter((hero) => scene.text.includes(hero.displayName));
        expect(scene.heroIds).toEqual(actual.map((hero) => hero.id));
        expect(scene.artBrief).toContain(`Кількість дітей: ${actual.length}`);
        for (const hero of input.heroes) {
          expect(scene.artBrief.includes(`[${hero.id}]`)).toBe(scene.heroIds.includes(hero.id));
        }
      }
      const ending = plan.scenes.at(-1)!;
      expect(ending.heroIds).toEqual(input.heroes.map((hero) => hero.id));
      input.heroes.forEach((hero) => expect(ending.text).toContain(hero.displayName));
      expect(plan.scenes.slice(0, -1).some((scene) => scene.heroIds.length === count && /«|—/.test(scene.text))).toBe(true);
    }
  });
  it('preserves age and participants at every legal cast size/gender combination with 60-character names', async () => {
    let olderFallbacks = 0;
    for (const age of [3, 6]) for (const count of [1, 2, 3]) for (let mask = 0; mask < 2 ** count; mask++) {
      const input = brief(count, age, templateId);
      input.heroes.forEach((hero, index) => {
        hero.displayName = String.fromCharCode(0x410 + index).repeat(60);
        hero.gender = mask & (1 << index) ? 'girl' : 'boy';
      });
      const plan = await new TemplateProvider().compose(input, signal());
      for (const [index, episode] of templates[templateId].episodes.entries()) {
        const band = age < 5 ? 'young' : 'older';
        const rendered = renderEpisode(episode, input.heroes, band);
        expect(rendered.text.length).toBeLessThanOrEqual(320);
        expect(plan.scenes[index].text).toBe(rendered.text);
        for (const hero of input.heroes) {
          expect(rendered.text.includes(hero.displayName)).toBe(rendered.heroIds.includes(hero.id));
        }
        if (rendered.usedShort) {
          expect(rendered.text).toBe(renderFragments(episode.text[band].short, input.heroes).text);
          if (band === 'older') {
            olderFallbacks++;
            expect(rendered.text).not.toBe(renderFragments(episode.text.young.short, input.heroes).text);
          }
        }
      }
    }
    expect(olderFallbacks).toBeGreaterThan(0);
  });
});

describe('gender agreements at different scenes and roles', () => {
  // Expected editorial forms are independent of the fragment renderer.
  const checks = [
    { template: 'big-machines', scene: 0, role: 'lead', boy: 'знайшов', girl: 'знайшла' },
    { template: 'big-machines', scene: 3, role: 'helper', boy: 'знайшов', girl: 'знайшла' },
    { template: 'big-machines', scene: 4, role: 'partner', boy: 'готовий', girl: 'готова' },
    { template: 'farm-mystery', scene: 0, role: 'lead', boy: 'помітив', girl: 'помітила' },
    { template: 'farm-mystery', scene: 4, role: 'lead', boy: 'готовий', girl: 'готова' },
    { template: 'farm-mystery', scene: 9, role: 'lead', boy: 'певен', girl: 'певна' },
  ] as const;
  it('checks both age bands, genders, solo fallbacks and every cast member in renderer context', async () => {
    for (const age of [3, 6]) for (const count of [1, 2, 3]) for (let mask = 0; mask < 2 ** count; mask++) {
      for (const check of checks) {
        const input = brief(count, age, check.template);
        input.heroes.forEach((hero, index) => { hero.gender = mask & (1 << index) ? 'girl' : 'boy'; });
        const actor = input.heroes.find((hero) => hero.role === check.role) ?? input.heroes[0];
        const text = (await new TemplateProvider().compose(input, signal())).scenes[check.scene].text;
        expect(text).toContain(check[actor.gender]);
        expect(text).not.toContain(check[actor.gender === 'boy' ? 'girl' : 'boy']);
      }
      for (const hero of cast(count, age)) for (const gender of ['boy', 'girl'] as const) {
        hero.gender = gender;
        const fragment = [n({ role: hero.role }), ' ', g({ role: hero.role }, 'готовий', 'готова')];
        const heroes = cast(count, age); heroes[heroes.findIndex((h) => h.id === hero.id)] = hero;
        expect(renderFragments(fragment, heroes).text).toBe(`${hero.displayName} ${gender === 'boy' ? 'готовий' : 'готова'}`);
      }
    }
  });
});
