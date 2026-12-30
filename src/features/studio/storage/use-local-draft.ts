'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Book } from '@/domain/story/contracts';
import type { DraftInput } from '../state/draft-input';
import { DRAFT_KEY, type DraftV1 } from './draft-contract';
import type { DraftRepository, LoadResult, WriteResult } from './local-draft-repository';

export function useLocalDraft(input: DraftInput, book: Book | null, step: number, repository: DraftRepository,
  initial: LoadResult, restore: (draft: DraftV1) => void, reset: () => void) {
  const [enabled, setEnabled] = useState(false);
  const [problem, setProblem] = useState<string | null>(initial.kind === 'empty' ? null : initial.kind);
  const [message, setMessage] = useState('Дані поки лише в пам’яті вкладки');
  const enabledRef = useRef(false);
  const epoch = useRef(0);
  const build = useCallback((target = step, result = book): DraftV1 => ({ schemaVersion: 1, updatedAt: new Date().toISOString(),
    brief: input, book: result, step: target, overridesBySceneId: {}, readerPosition: { kind: 'cover' } }), [input, book, step]);
  const handleResult = useCallback((result: WriteResult) => {
    if (result === 'saved') { setMessage('Текст та імена збережено локально · фото не збережено'); return; }
    enabledRef.current = false; setEnabled(false); setProblem(result === 'conflict' ? 'conflict' : 'unavailable');
    setMessage('Не вдалося зберегти нові зміни. Вони залишаються лише у вкладці');
  }, []);
  const flush = useCallback(async (target = step, resultBook = book) => {
    if (!enabledRef.current) return;
    const revision = epoch.current;
    const result = await repository.save(build(target, resultBook));
    if (revision === epoch.current) handleResult(result);
  }, [step, book, repository, build, handleResult]);
  const latestFlush = useRef(flush);
  useEffect(() => { latestFlush.current = flush; }, [flush]);
  useEffect(() => {
    if (!enabled || problem) return;
    const timer = setTimeout(() => { void flush(); }, 500);
    return () => clearTimeout(timer);
  }, [enabled, problem, flush]);
  useEffect(() => {
    const conflict = (event: StorageEvent) => {
      if (event.key !== DRAFT_KEY && event.key !== null) return;
      epoch.current++; enabledRef.current = false; setEnabled(false); setProblem('conflict');
      setMessage('Інша вкладка змінила чернетку. Автозбереження зупинено');
    };
    const exit = () => { void latestFlush.current(); };
    window.addEventListener('storage', conflict); window.addEventListener('pagehide', exit);
    return () => { window.removeEventListener('storage', conflict); window.removeEventListener('pagehide', exit); exit(); };
  }, []);
  async function toggle(value: boolean) {
    epoch.current++; enabledRef.current = value; setEnabled(value);
    if (value) { handleResult(await repository.save(build())); }
    else {
      const result = await repository.remove();
      if (result === 'removed') { setProblem(null); setMessage('Збереження вимкнено. Локальну копію видалено'); }
      else { setProblem(result === 'conflict' ? 'conflict' : 'unavailable'); setMessage('Збереження вимкнено, але видалити локальну копію не вдалося'); }
    }
  }
  async function load() {
    epoch.current++; enabledRef.current = false; setEnabled(false);
    const found = await repository.load();
    if (found.kind === 'ready') {
      if (!window.confirm('Замінити поточні дані збереженою чернеткою? Фото доведеться вибрати знову.')) { setProblem('ready'); return; }
      restore(found.draft); setProblem(null); enabledRef.current = true; setEnabled(true);
      setMessage('Чернетку відновлено. Фото виберіть знову');
    } else { setProblem(found.kind === 'empty' ? null : found.kind); setMessage('Чернетку не відновлено. Поточні дані залишаються у вкладці'); }
  }
  async function overwrite() {
    if (!window.confirm('Замінити іншу збережену чернетку поточними даними?')) return;
    epoch.current++;
    const result = await repository.save(build(), true);
    if (result === 'saved') { setProblem(null); enabledRef.current = true; setEnabled(true); }
    handleResult(result);
  }
  async function remove() {
    if (!window.confirm('Видалити збережену чернетку та очистити поточні дані й фото?')) return;
    epoch.current++; enabledRef.current = false; setEnabled(false);
    const result = await repository.remove();
    if (result === 'removed') { setProblem(null); reset(); setMessage('Чернетку й фото видалено'); }
    else { setProblem(result === 'conflict' ? 'conflict' : 'unavailable'); setMessage('Не вдалося видалити чернетку. Збережені дані можуть лишатися в браузері'); }
  }
  return { enabled, problem, message, flush, toggle, load, overwrite, remove };
}
