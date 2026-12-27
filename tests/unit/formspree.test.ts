import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFormspreeProvider } from '../../src/server/requests/formspree';
import { syntheticRequest } from '../fixtures';

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const send = () => createFormspreeProvider('https://formspree.io/f/test').send(randomUUID(), syntheticRequest);
describe('Formspree adapter (mock network only)', () => {
  it.each([200, 201, 202, 204])('HTTP %i is acceptance, never proof of delivery', async (status) => {
    const response = new Response(null, { status });
    const bodyRead = vi.spyOn(response, 'json');
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal('fetch', fetchMock);
    expect(await send()).toMatchObject({ status: 'accepted', httpStatus: status, timedOut: false });
    expect(bodyRead).not.toHaveBeenCalled();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ bookLanguage: 'Українська', bookTheme: 'Космічна пригода' });
    expect(Object.keys(body)).not.toContain('photo');
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ signal: expect.any(AbortSignal), redirect: 'error' });
    expect(fetchMock).toHaveBeenCalledOnce();
  });
  it.each([400, 401, 403, 429])('HTTP %i explicitly rejects without retry', async (status) => {
    const mock = vi.fn().mockResolvedValue(new Response('PRIVATE RESPONSE', { status }));
    vi.stubGlobal('fetch', mock);
    expect(await send()).toMatchObject({ status: 'failed', httpStatus: status, errorCategory: 'provider_rejected' });
    expect(mock).toHaveBeenCalledOnce();
  });
  it.each([408, 500, 502, 503])('HTTP %i remains ambiguous without retry', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('PRIVATE RESPONSE', { status })));
    const result = await send();
    expect(result).toMatchObject({ status: 'unknown', httpStatus: status });
    expect(JSON.stringify(result)).not.toContain('PRIVATE');
    expect(fetch).toHaveBeenCalledOnce();
  });
  it.each([
    [new DOMException('private timeout', 'TimeoutError'), 'timeout', true],
    [new DOMException('private abort', 'AbortError'), 'aborted', false],
    [new TypeError('private network URL and body'), 'network', false],
  ])('sanitizes transport error %s', async (error, category, timedOut) => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));
    expect(await send()).toMatchObject({ status: 'unknown', errorCategory: category, timedOut });
    expect(fetch).toHaveBeenCalledOnce();
  });
  it('passes the 8-second AbortSignal and handles cancellation', async () => {
    const controller = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal);
    vi.stubGlobal('fetch', vi.fn((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true });
    })));
    const result = send();
    controller.abort(new DOMException('private', 'TimeoutError'));
    expect(await result).toMatchObject({ status: 'unknown', timedOut: true });
    expect(timeout).toHaveBeenCalledWith(8000);
  });
  it('does not parse a possibly malformed body after acceptance', async () => {
    const response = new Response('not json', { status: 200 });
    vi.spyOn(response, 'json').mockRejectedValue(new Error('private body parse error'));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    expect(await send()).toMatchObject({ status: 'accepted' });
    expect(response.json).not.toHaveBeenCalled();
  });
  it.each(['http://formspree.io/f/test', 'https://example.com/f/test', 'https://formspree.io/other'])('rejects invalid endpoint %s', (url) => {
    expect(() => createFormspreeProvider(url)).toThrow();
  });
});
