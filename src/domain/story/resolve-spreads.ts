import type { Page, ReaderPosition } from './contracts';
import { getLayout } from './layout';

export type Spread = { kind: 'cover' } | { kind: 'interior'; left: number | null; right: number | null };

export function resolveSpreads(layoutId: string): Spread[] {
  const layout = getLayout(layoutId);
  const spreads: Spread[] = [{ kind: 'cover' }, { kind: 'interior', left: null, right: layout.introOrdinal }];
  for (let left = layout.firstTextOrdinal; left < layout.dedicationOrdinal; left += layout.pagesPerScene) {
    spreads.push({ kind: 'interior', left, right: left + 1 });
  }
  spreads.push({ kind: 'interior', left: layout.dedicationOrdinal, right: null });
  return spreads;
}

export function resolvePosition(position: ReaderPosition, layoutId: string): number {
  const spreads = resolveSpreads(layoutId);
  if (position.kind === 'cover') return 0;
  const index = spreads.findIndex((spread) => spread.kind === 'interior' &&
    (spread.left === position.ordinal || spread.right === position.ordinal));
  if (index < 0 || !Number.isInteger(position.ordinal)) throw new Error('INVALID_READER_POSITION');
  return index;
}

export function getPage(pages: Page[], ordinal: number) {
  const page = pages.find((item) => item.ordinal === ordinal);
  if (!page) throw new Error('UNKNOWN_PAGE');
  return page;
}
