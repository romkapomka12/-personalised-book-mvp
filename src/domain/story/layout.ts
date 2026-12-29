export const SQUARE_24 = Object.freeze({
  id: 'square-24-v1' as const,
  internalPageCount: 24,
  sceneCount: 11,
  introOrdinal: 1,
  dedicationOrdinal: 24,
  firstTextOrdinal: 2,
  pagesPerScene: 2,
  readerPositionCount: 14,
});

export type LayoutId = typeof SQUARE_24.id;

export function getLayout(id: string) {
  if (id !== SQUARE_24.id) throw new Error('UNKNOWN_LAYOUT');
  return SQUARE_24;
}

export function sceneOrdinals(index: number, layoutId: string) {
  const layout = getLayout(layoutId);
  if (!Number.isInteger(index) || index < 0 || index >= layout.sceneCount) throw new Error('INVALID_SCENE_INDEX');
  const text = layout.firstTextOrdinal + index * layout.pagesPerScene;
  return { text, art: text + 1 };
}
