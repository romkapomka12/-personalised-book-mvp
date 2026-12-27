import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFormspreeProvider } from '../../src/server/requests/formspree';
import { syntheticRequest } from '../fixtures';

afterEach(() => vi.unstubAllGlobals());
describe('Formspree adapter', () => {
  it('sends a human-readable text notification with request ID and no photo', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const id = randomUUID();
    await createFormspreeProvider('https://formspree.io/f/test').send(id, syntheticRequest);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ requestId: id, bookLanguage: 'Українська', bookTheme: 'Космічна пригода' });
    expect(Object.keys(body)).not.toContain('photo');
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });
  it('rejects provider errors without exposing the response body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('private provider detail', { status: 500 })));
    await expect(createFormspreeProvider('https://formspree.io/f/test').send(randomUUID(), syntheticRequest)).rejects.toThrow('Notification delivery failed');
  });
  it.each(['http://formspree.io/f/test', 'https://example.com/f/test', 'https://formspree.io/other'])('rejects invalid provider endpoint %s', (url) => {
    expect(() => createFormspreeProvider(url)).toThrow();
  });
});
