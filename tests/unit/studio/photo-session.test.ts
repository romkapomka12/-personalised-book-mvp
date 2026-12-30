import { describe, expect, it, vi } from 'vitest';
import { PhotoSession } from '../../../src/features/studio/photos/photo-session';

function setup(decode = vi.fn(async (_url: string) => { void _url; })) {
  let id = 0;
  const api = { createObjectURL: vi.fn(() => `blob:synthetic-${++id}`), revokeObjectURL: vi.fn() };
  return { api, session: new PhotoSession(api, decode) };
}
const photo = () => new File(['synthetic'], 'synthetic-child.png', { type: 'image/png' });
describe('volatile PhotoSession', () => {
  it('releases replaced, removed and exit URLs with stable hero identity', async () => {
    const { session, api } = setup();
    const first = await session.select('hero-a', photo());
    const second = await session.select('hero-a', photo());
    expect(api.revokeObjectURL).toHaveBeenCalledWith(first);
    await session.select('hero-b', photo()); session.remove('hero-a');
    expect(api.revokeObjectURL).toHaveBeenCalledWith(second);
    session.clear(); expect(api.revokeObjectURL).toHaveBeenCalledTimes(3);
  });
  it('rejects wrong type, empty/oversize and undecodable files', async () => {
    const { session, api } = setup();
    await expect(session.select('a', new File(['x'], 'x.svg', { type: 'image/svg+xml' }))).rejects.toThrow('PHOTO_TYPE');
    await expect(session.select('a', new File([], 'x.png', { type: 'image/png' }))).rejects.toThrow('PHOTO_SIZE');
    const big = photo(); Object.defineProperty(big, 'size', { value: 10 * 1024 * 1024 + 1 });
    await expect(session.select('a', big)).rejects.toThrow('PHOTO_SIZE'); expect(api.createObjectURL).not.toHaveBeenCalled();
    const bad = setup(vi.fn(async () => { throw new Error('decode'); }));
    await expect(bad.session.select('a', photo())).rejects.toThrow('PHOTO_DECODE'); expect(bad.api.revokeObjectURL).toHaveBeenCalledWith('blob:synthetic-1');
  });
  it('revokes pending URLs on exit and rejects stale decodes without leaking or replacing the latest photo', async () => {
    const resolvers: (() => void)[] = [];
    const { session, api } = setup(vi.fn(() => new Promise<void>((resolve) => resolvers.push(resolve))));
    const first = session.select('a', photo()); const failed = expect(first).rejects.toThrow('PHOTO_CHANGED');
    const second = session.select('a', photo()); expect(api.revokeObjectURL).toHaveBeenCalledWith('blob:synthetic-1');
    resolvers[1](); expect(await second).toBe('blob:synthetic-2'); resolvers[0](); await failed;
    const third = session.select('b', photo()); const cancelled = expect(third).rejects.toThrow('PHOTO_CHANGED');
    session.clear(); expect(api.revokeObjectURL).toHaveBeenCalledWith('blob:synthetic-3'); resolvers[2](); await cancelled;
    expect(api.revokeObjectURL).toHaveBeenCalledTimes(3);
  });
});
