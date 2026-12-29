import { templates } from './uk/templates';

export type SampleAsset = {
  src: string; format: 'svg' | 'webp'; width: number; height: number;
  alt: string; technicalDemo: boolean;
};

const entries: [string, SampleAsset][] = [];
for (const template of Object.values(templates)) {
  for (const [suffix, alt] of [
    ['cover', `Технічна обкладинка: ${template.title}`],
    ['intro', `Технічний вступ: ${template.title}`],
    ...template.episodes.map((episode) => [episode.id, `Технічний зразок: ${episode.beat}`]),
  ]) {
    const id = `${template.assetPrefix}-${suffix}`;
    entries.push([id, { src: `/studio/samples/${id}.svg`, format: 'svg', width: 600, height: 600, alt, technicalDemo: true }]);
  }
}
entries.push(['creative-sample', { src: '/studio/samples/creative-sample.svg', format: 'svg', width: 600, height: 600,
  alt: 'Технічний зразок творчої пригоди: стежка та паперовий вітряк', technicalDemo: true }]);

// Change only an entry/resource to replace a technical SVG with approved WebP.
export const sampleAssets: Readonly<Record<string, Readonly<SampleAsset>>> = Object.freeze(
  Object.fromEntries(entries.map(([id, asset]) => [id, Object.freeze(asset)])),
);
export const hasSampleAsset = (id: string): boolean => Object.hasOwn(sampleAssets, id);
export function getSampleAsset(id: string): Readonly<SampleAsset> {
  if (!hasSampleAsset(id)) throw new Error('UNKNOWN_SAMPLE_ASSET');
  return sampleAssets[id];
}
