import { beforeEach, afterEach, vi } from 'vitest';

// Every network operation in unit/integration tests needs an explicit mock.
beforeEach(() => vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('External network disabled in local tests')))));
afterEach(() => vi.unstubAllGlobals());
