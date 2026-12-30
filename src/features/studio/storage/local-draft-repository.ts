import { DRAFT_KEY, MAX_DRAFT_CHARS, draftV1Schema, type DraftV1 } from './draft-contract';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export type LoadResult = { kind: 'ready'; draft: DraftV1 } | { kind: 'empty' | 'unsupported' | 'corrupt' | 'unavailable' };
export type WriteResult = 'saved' | 'removed' | 'conflict' | 'invalid' | 'unavailable';
export interface DraftRepository {
  load(): Promise<LoadResult>;
  save(input: DraftV1, replace?: boolean): Promise<WriteResult>;
  remove(): Promise<WriteResult>;
}
export class LocalDraftRepository implements DraftRepository {
  private expected: string | null | undefined;
  private writable = false;
  constructor(private readonly storage: () => Store) {}
  async load(): Promise<LoadResult> {
    let raw: string | null;
    try {
      raw = this.storage().getItem(DRAFT_KEY); this.expected = raw; this.writable = false;
    } catch { return { kind: 'unavailable' }; }
    try {
      if (raw === null) { this.writable = true; return { kind: 'empty' }; }
      if (raw.length > MAX_DRAFT_CHARS) return { kind: 'corrupt' };
      const value: unknown = JSON.parse(raw);
      if (value && typeof value === 'object' && 'schemaVersion' in value && value.schemaVersion !== 1) return { kind: 'unsupported' };
      const result = draftV1Schema.safeParse(value);
      this.writable = result.success;
      return result.success ? { kind: 'ready', draft: result.data } : { kind: 'corrupt' };
    } catch { return { kind: 'corrupt' }; }
  }
  async save(input: DraftV1, replace = false): Promise<WriteResult> {
    const parsed = draftV1Schema.safeParse(input);
    if (!parsed.success) return 'invalid';
    const raw = JSON.stringify(parsed.data);
    if (raw.length > MAX_DRAFT_CHARS) return 'invalid';
    try {
      const store = this.storage(); const current = store.getItem(DRAFT_KEY);
      if (!replace && (!this.writable || this.expected === undefined || current !== this.expected)) return 'conflict';
      store.setItem(DRAFT_KEY, raw); this.expected = raw; this.writable = true;
      return 'saved';
    } catch { return 'unavailable'; }
  }
  async remove(): Promise<WriteResult> {
    try {
      const store = this.storage();
      if (this.expected === undefined || store.getItem(DRAFT_KEY) !== this.expected) return 'conflict';
      store.removeItem(DRAFT_KEY); this.expected = null; this.writable = true; return 'removed';
    } catch { return 'unavailable'; }
  }
}
