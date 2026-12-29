import { describe, expect, it, vi } from 'vitest';
import { MockProvider } from '../../../src/providers/story/mock-provider';
import { TemplateProvider } from '../../../src/providers/story/template-provider';
import { getStoryProvider } from '../../../src/providers/story/registry';
import { brief, creative, signal } from './fixtures';

describe('provider isolation and Mock lifecycle', () => {
  it('routes two modes explicitly and rejects mode mismatches', async () => {
    expect(getStoryProvider('template')).toBeInstanceOf(TemplateProvider);
    expect(getStoryProvider('creative')).toBeInstanceOf(MockProvider);
    await expect(new TemplateProvider().compose(creative(), signal())).rejects.toThrow('PROVIDER_MODE_MISMATCH');
    await expect(new MockProvider().compose(brief(), signal())).rejects.toThrow('PROVIDER_MODE_MISMATCH');
  });
  it.each([1, 2, 3])('produces a deterministic labeled demo for %s heroes without network', async (count) => {
    const input = creative(count); const provider = new MockProvider();
    const first = await provider.compose(input, signal());
    expect(await provider.compose(input, signal())).toEqual(first);
    expect(first.source).toEqual({ provider: 'mock', version: 1, demo: true });
    expect(first.scenes).toHaveLength(11);
    expect(first.scenes.at(-1)?.heroIds).toHaveLength(count);
    expect(first.scenes[0].artBrief).toContain(input.mode === 'creative' ? input.idea : '');
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each(['error', 'timeout', 'malformed'] as const)('fails explicitly for %s without a fallback', async (failure) => {
    await expect(new MockProvider({ failure }).compose(creative(), signal())).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('accepts maximum-length creative input and names without omitting data from the brief', async () => {
    const input = creative(3);
    if (input.mode !== 'creative') throw new Error('Invalid fixture');
    input.idea = 'І'.repeat(500); input.setting = 'С'.repeat(100);
    input.heroes.forEach((hero) => { hero.displayName = 'Я'.repeat(60); });
    const plan = await new MockProvider().compose(input, signal());
    expect(plan.scenes[0].artBrief).toContain(input.idea);
    expect(plan.scenes.at(-1)?.heroIds).toHaveLength(3);
    expect(plan.scenes.every((scene) => scene.text.length <= 320)).toBe(true);
  });
  it('supports pre-cancelled composition in both providers', async () => {
    const controller = new AbortController(); controller.abort();
    await expect(new MockProvider().compose(creative(), controller.signal)).rejects.toThrow('COMPOSITION_ABORTED');
    await expect(new TemplateProvider().compose(brief(), controller.signal)).rejects.toThrow('COMPOSITION_ABORTED');
  });
  it('cancels latency and keeps a later operation independent', async () => {
    vi.useFakeTimers();
    try {
      const provider = new MockProvider({ latencyMs: 100 }); const controller = new AbortController();
      const first = provider.compose(creative(), controller.signal);
      const rejected = expect(first).rejects.toThrow('COMPOSITION_ABORTED');
      controller.abort(); await rejected;
      const second = provider.compose(creative(), signal());
      await vi.advanceTimersByTimeAsync(100);
      expect((await second).source.provider).toBe('mock');
      expect(vi.getTimerCount()).toBe(0);
    } finally { vi.useRealTimers(); }
  });
  it('rejects unsafe mock timing configuration', () => {
    for (const latencyMs of [-1, Number.NaN, Infinity, 5001]) expect(() => new MockProvider({ latencyMs })).toThrow('INVALID_MOCK_LATENCY');
  });
});
