'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { studioUk as copy } from '@/content/studio/uk';
import { heroSchema, type Book } from '@/domain/story/contracts';
import { buildBook } from '@/domain/story/build-book';
import { validateBook } from '@/domain/story/validate-book';
import { getSampleAsset, hasSampleAsset } from '@/content/stories/sample-assets';
import { getStoryProvider } from '@/providers/story/registry';
import { compositionKey, draftInputSchema, freshInput, newHero, toStoryBrief, type DraftInput } from './state/draft-input';
import { LocalDraftRepository, type LoadResult } from './storage/local-draft-repository';
import type { DraftV1 } from './storage/draft-contract';
import { useLocalDraft } from './storage/use-local-draft';
import { decodePhoto, PhotoSession } from './photos/photo-session';
import { SamplePortrait } from './wizard/sample-portrait';
import styles from './studio.module.css';

type Boot = { input: DraftInput; repository: LocalDraftRepository; found: LoadResult };
export function StudioApp() {
  const [boot, setBoot] = useState<Boot | null>(null);
  useEffect(() => {
    let active = true;
    const repository = new LocalDraftRepository(() => window.localStorage);
    void repository.load().then((found) => { if (active) setBoot({ repository, found, input: freshInput() }); });
    return () => { active = false; };
  }, []);
  return <div className={styles.shell}>{boot ? <StudioWizard boot={boot} /> : <main id="main" className={styles.content}><p role="status">{copy.loading}</p></main>}</div>;
}

function StudioWizard({ boot }: { boot: Boot }) {
  const form = useForm<DraftInput>({ resolver: zodResolver(draftInputSchema), defaultValues: boot.input });
  const values = useWatch({ control: form.control }) as DraftInput;
  const { register } = form;
  const [step, setStep] = useState(0);
  const [book, setBook] = useState<Book | null>(null);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [photoErrors, setPhotoErrors] = useState<Record<string, string>>({});
  const [photoPending, setPhotoPending] = useState<Record<string, boolean>>({});
  const [approvals, setApprovals] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const session = useRef<PhotoSession | null>(null);
  const photoSelections = useRef(new Map<string, symbol>());
  const operation = useRef<{ id: number; controller?: AbortController }>({ id: 0 });
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(true);
  const stop = useCallback(() => {
    operation.current.controller?.abort(); operation.current = { id: operation.current.id + 1 };
    setBusy(false);
  }, []);
  useEffect(() => {
    mounted.current = true;
    const photoSession = new PhotoSession(URL, decodePhoto); session.current = photoSession;
    const selections = photoSelections.current;
    const exit = () => { selections.clear(); photoSession.clear(); setPhotos({}); setApprovals({}); setPhotoPending({}); };
    window.addEventListener('pagehide', exit);
    return () => { mounted.current = false; operation.current.controller?.abort(); selections.clear(); photoSession.clear(); window.removeEventListener('pagehide', exit); };
  }, []);
  const resetPhotos = useCallback(() => {
    photoSelections.current.clear(); session.current?.clear(); setPhotos({}); setPhotoErrors({}); setApprovals({}); setPhotoPending({});
  }, []);
  const restore = useCallback((saved: DraftV1) => {
    stop(); resetPhotos(); form.reset(saved.brief); setBook(saved.book); setStep(saved.step); setStatus('');
  }, [form, resetPhotos, stop]);
  const reset = useCallback(() => {
    stop(); resetPhotos(); form.reset(freshInput()); setBook(null); setStep(0); setStatus('');
  }, [form, resetPhotos, stop]);
  const draft = useLocalDraft(values, book, step, boot.repository, boot.found, restore, reset);
  const go = async (target: number, resultBook = book) => {
    await draft.flush(target, resultBook); setStep(target); setStatus('');
    requestAnimationFrame(() => { heading.current?.focus(); window.scrollTo({ top: 0, behavior: 'instant' }); });
  };
  function report(error: z.ZodError, prefix = '') {
    form.clearErrors();
    error.issues.forEach((issue, index) => {
      const path = `${prefix}${issue.path.join('.')}` as FieldPath<DraftInput>;
      form.setError(path || 'root', { message: path.endsWith('displayName') ? copy.nameError : copy.fieldError }, { shouldFocus: index === 0 });
    });
  }
  async function nextHeroes() {
    const parsed = z.array(heroSchema).min(1).max(3).safeParse(form.getValues().heroes);
    if (!parsed.success) { report(parsed.error, 'heroes.'); return; }
    if (Object.values(photoErrors).some(Boolean)) { setStatus(copy.photoError); return; }
    form.clearErrors(); await go(2);
  }
  function resize(count: number) {
    const current = form.getValues().heroes;
    for (const hero of current.slice(count)) { photoSelections.current.delete(hero.id); session.current?.remove(hero.id); }
    const next = current.slice(0, count);
    while (next.length < count) next.push(newHero(next.length));
    form.setValue('heroes', next, { shouldDirty: true });
    const ids = new Set(next.map((hero) => hero.id));
    setPhotos((old) => Object.fromEntries(Object.entries(old).filter(([id]) => ids.has(id))));
    setApprovals((old) => Object.fromEntries(Object.entries(old).filter(([id]) => ids.has(id))));
    setPhotoErrors((old) => Object.fromEntries(Object.entries(old).filter(([id]) => ids.has(id))));
    setPhotoPending((old) => Object.fromEntries(Object.entries(old).filter(([id]) => ids.has(id))));
  }
  async function upload(heroId: string, input: HTMLInputElement) {
    const file = input.files?.[0]; if (!file || !session.current) return;
    const selection = Symbol(); photoSelections.current.set(heroId, selection);
    const isCurrent = () => mounted.current && photoSelections.current.get(heroId) === selection;
    setApprovals((old) => ({ ...old, [heroId]: false }));
    setPhotoPending((old) => ({ ...old, [heroId]: true }));
    try {
      const url = await session.current.select(heroId, file);
      if (!isCurrent()) return;
      setPhotos((old) => ({ ...old, [heroId]: url })); setPhotoErrors((old) => ({ ...old, [heroId]: '' }));
      setApprovals((old) => ({ ...old, [heroId]: false }));
    } catch (error) {
      if (!isCurrent()) return;
      const code = error instanceof Error ? error.message : 'PHOTO_DECODE';
      if (code !== 'PHOTO_CHANGED') setPhotoErrors((old) => ({ ...old, [heroId]: copy.photoErrors[code] ?? copy.photoErrors.PHOTO_DECODE }));
      input.value = '';
    } finally { if (isCurrent()) setPhotoPending((old) => ({ ...old, [heroId]: session.current?.isPending(heroId) ?? false })); }
  }
  function clearPhoto(id: string) {
    photoSelections.current.delete(id); session.current?.remove(id); setPhotos((old) => ({ ...old, [id]: '' }));
    setPhotoErrors((old) => ({ ...old, [id]: '' })); setApprovals((old) => ({ ...old, [id]: false }));
    setPhotoPending((old) => ({ ...old, [id]: false }));
    const input = document.getElementById(`photo-${id}`) as HTMLInputElement | null; if (input) input.value = '';
  }
  async function compose(input: DraftInput) {
    if (operation.current.controller) return;
    if (Object.values(photoErrors).some(Boolean)) { setStatus(copy.photoError); return; }
    const parsed = (() => { try { return { brief: toStoryBrief(input) }; } catch (error) { if (error instanceof z.ZodError) report(error); return null; } })();
    if (!parsed) return;
    const brief = parsed.brief;
    form.clearErrors(); setStatus('');
    if (book && compositionKey(brief) === compositionKey(book.composedBrief)) {
      const updated = validateBook({ ...book, revision: book.revision + 1, composedBrief: brief }, hasSampleAsset);
      setBook(updated); await go(3, updated); return;
    }
    const controller = new AbortController(); const id = operation.current.id + 1;
    operation.current = { id, controller }; setBusy(true);
    try {
      const plan = await getStoryProvider(brief.mode, { latencyMs: 400 }).compose(brief, controller.signal);
      const candidate = buildBook(plan, brief, crypto.randomUUID(), hasSampleAsset);
      if (operation.current.id !== id || !mounted.current) return;
      setBook(candidate); await go(3, candidate);
      requestAnimationFrame(() => heading.current?.focus());
    } catch { if (operation.current.id === id && mounted.current) setStatus(copy.composeError); }
    finally { if (operation.current.id === id && mounted.current) { operation.current = { id }; setBusy(false); } }
  }
  const errorFor = (key: FieldPath<DraftInput>) => form.getFieldState(key, form.formState).error?.message;
  const errorId = (key: FieldPath<DraftInput>) => `studio-error-${key.replaceAll('.', '-')}`;
  const err = (key: FieldPath<DraftInput>) => errorFor(key) ? <span id={errorId(key)} className={styles.error} role="alert">{errorFor(key)}</span> : null;
  const photoFailed = Object.values(photoErrors).some(Boolean) || Object.values(photoPending).some(Boolean);
  const resultAsset = book && step === 3 ? getSampleAsset(book.plan.coverAssetId) : getSampleAsset(values.mode === 'creative' ? 'creative-sample' : values.templateId === 'big-machines' ? 'machines-cover' : 'farm-cover');
  const coverHeroes = step === 3 && book ? book.composedBrief.heroes : values.heroes;
  const cover = <figure className={styles.shelf}><div className={styles.cover}>
    <Image src={resultAsset.src} alt={resultAsset.alt} width={300} height={300} unoptimized />
    <h2>{book && step === 3 ? book.composedBrief.titleOverride || book.plan.title : values.titleOverride || (values.mode === 'creative' ? copy.modes[1].title : copy.templates.find((t) => t.id === values.templateId)!.title)}</h2>
    <p>{coverHeroes.map((hero) => hero.displayName).filter(Boolean).join(' · ')}</p>
  </div><figcaption>{copy.sampleNotice}</figcaption></figure>;

  return <>
    <a className={styles.skip} href="#main">{copy.skip}</a>
    <header className={styles.header}><Link href="/" className={styles.brand}>{copy.brand}</Link><span>{copy.demo}</span><Link href="/">{copy.backToSite}</Link></header>
    <nav className={styles.progress} aria-label="Кроки студії">{copy.steps.map((title, index) => <button type="button" key={title}
      disabled={busy || index > Math.min(step, 2)} aria-current={index < 3 && step === index ? 'step' : undefined} onClick={() => void go(index)}>{index + 1} {title}</button>)}</nav>
    <main id="main" className={styles.content}>
      <h1 ref={heading} tabIndex={-1}>{step === 2 && values.mode === 'creative' ? copy.creativeTitle : copy.titles[step]}</h1>
      <form onSubmit={(event) => {
        if (step === 2) { void form.handleSubmit(compose)(event); return; }
        event.preventDefault();
        if (step === 1) void nextHeroes();
      }} noValidate>
        <fieldset disabled={busy} className={styles.fields}>
          {step === 0 && <div className={styles.split}><div><p className={styles.intro}>{copy.resultNote}</p>
            {copy.modes.map((mode) => <button type="button" key={mode.id} className={`${styles.choice} ${values.mode === mode.id ? styles.selected : ''}`}
              aria-pressed={values.mode === mode.id} onClick={() => form.setValue('mode', mode.id, { shouldDirty: true })}><strong>{mode.title}</strong><span>{mode.description}</span></button>)}
            <button type="button" className={styles.primary} onClick={() => void go(1)}>{copy.chooseHeroes}</button>
          </div>{cover}</div>}
          {step === 1 && <>
            <div className={styles.row}><span>{copy.count}</span>{[1, 2, 3].map((count) => <button key={count} type="button" aria-pressed={values.heroes.length === count} onClick={() => resize(count)}>{count}</button>)}</div>
            <p className={styles.note}>{copy.photoNotice}</p>
            <div className={styles.heroes}>{values.heroes.map((hero, index) => <section key={hero.id} className={styles.panel} aria-label={`${copy.hero} ${index + 1}`}>
              <h2>{copy.hero} {index + 1}</h2><div className={styles.portraits}>{photos[hero.id] && <Image unoptimized src={photos[hero.id]} alt={copy.portrait} width={120} height={120} />}<SamplePortrait styleId={values.styleId} /></div>
              <p className={styles.note}>{copy.sampleNotice}</p>
              <label>{copy.photo}<input id={`photo-${hero.id}`} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void upload(hero.id, event.currentTarget)} /></label>
              {photoErrors[hero.id] && <p className={styles.error} role="alert">{photoErrors[hero.id]}</p>}
              {(photos[hero.id] || photoErrors[hero.id]) && <button type="button" className={styles.quiet} onClick={() => clearPhoto(hero.id)}>{copy.removePhoto}</button>}
              <label>{copy.name}<input maxLength={60} autoComplete="off" aria-label={copy.name} aria-invalid={!!errorFor(`heroes.${index}.displayName`)} aria-describedby={errorFor(`heroes.${index}.displayName`) ? errorId(`heroes.${index}.displayName`) : undefined} {...register(`heroes.${index}.displayName`)} />{err(`heroes.${index}.displayName`)}</label>
              <div className={styles.two}><label>{copy.gender}<select {...register(`heroes.${index}.gender`)}><option value="girl">{copy.girl}</option><option value="boy">{copy.boy}</option></select></label>
                <label>{copy.age}<select {...register(`heroes.${index}.age`, { valueAsNumber: true })}>{[3, 4, 5, 6, 7, 8].map((age) => <option key={age} value={age}>{age}</option>)}</select></label></div>
              <label className={styles.check}><input type="checkbox" checked={!!approvals[hero.id]} onChange={(event) => setApprovals((old) => ({ ...old, [hero.id]: event.target.checked }))} />{copy.approve}</label>
            </section>)}</div>
            <h2>{copy.chooseStyle}</h2><div className={styles.styles}>{copy.styles.map((style) => <button type="button" key={style.id} aria-pressed={values.styleId === style.id}
              className={`${styles.styleChoice} ${values.styleId === style.id ? styles.selected : ''}`} onClick={() => { if (values.styleId !== style.id) { form.setValue('styleId', style.id, { shouldDirty: true }); setApprovals({}); setStatus(copy.invalidated); } }}>
              <SamplePortrait styleId={style.id} /><strong>{style.title}</strong><span>{style.description}</span></button>)}</div>
            <div className={styles.actions}><button type="button" onClick={() => void go(0)}>{copy.back}</button><button type="button" className={styles.primary} disabled={Object.values(photoPending).some(Boolean)} onClick={() => void nextHeroes()}>{copy.chooseAdventure}</button></div>
          </>}
          {step === 2 && <>
            {values.mode === 'template' ? <div className={styles.templates}>{copy.templates.map((template) => {
              const asset = getSampleAsset(template.asset); return <button type="button" key={template.id} aria-pressed={values.templateId === template.id}
                className={`${styles.storyChoice} ${values.templateId === template.id ? styles.selected : ''}`} onClick={() => form.setValue('templateId', template.id, { shouldDirty: true })}>
                <Image unoptimized src={asset.src} alt={asset.alt} width={300} height={220} /><strong>{template.title}</strong><span>{template.description}</span></button>;
            })}</div> : <div className={styles.panel}>
              <label>{copy.idea}<textarea maxLength={500} aria-label={copy.idea} aria-invalid={!!errorFor('idea')} aria-describedby={errorFor('idea') ? errorId('idea') : undefined} {...register('idea')} />{err('idea')}</label>
              <div className={styles.two}><label>{copy.setting}<input maxLength={100} aria-label={copy.setting} aria-invalid={!!errorFor('setting')} aria-describedby={errorFor('setting') ? errorId('setting') : undefined} {...register('setting')} />{err('setting')}</label>
                <label>{copy.tone}<select {...register('tone')}>{Object.entries(copy.tones).map(([id, title]) => <option value={id} key={id}>{title}</option>)}</select></label></div>
              <p className={styles.note}>{copy.creativeNotice}</p>
            </div>}
            <section className={styles.personal}><h2>{copy.personalize}</h2><div className={styles.two}>
              <label>{copy.title}<input maxLength={100} aria-label={copy.title} aria-invalid={!!errorFor('titleOverride')} aria-describedby={errorFor('titleOverride') ? errorId('titleOverride') : undefined} {...register('titleOverride')} />{err('titleOverride')}</label>
              <label>{copy.recipient}<input maxLength={100} {...register('dedication.recipient')} /></label>
              <label className={styles.wide}>{copy.wish}<textarea maxLength={320} {...register('dedication.wish')} /></label>
              <label>{copy.author}<input maxLength={100} {...register('dedication.author')} /></label>
              <label>{copy.date}<input maxLength={10} aria-label={copy.date} aria-invalid={!!errorFor('dedication.date')} aria-describedby={`studio-date-help${errorFor('dedication.date') ? ` ${errorId('dedication.date')}` : ''}`} placeholder="YYYY / YYYY-MM-DD" {...register('dedication.date')} />{err('dedication.date')}<small id="studio-date-help">{copy.dateHint}</small></label>
            </div></section>
            <div className={styles.actions}><button type="button" onClick={() => void go(1)}>{copy.back}</button><button type="submit" className={styles.primary} disabled={photoFailed}>{copy.compose}</button></div>
          </>}
          {step === 3 && book && <div className={styles.split}><div><p className={styles.intro}>{copy.resultNote}</p>
            <p>{book.plan.source.provider === 'mock' ? copy.mockLabel : copy.templateLabel}</p><p>{book.plan.intro.text}</p>
            {book.composedBrief.dedication.wish && <blockquote>{book.composedBrief.dedication.wish}<footer>{book.composedBrief.dedication.author} {book.composedBrief.dedication.date}</footer></blockquote>}
            <p className={styles.note}>{copy.resultNext}</p><button type="button" onClick={() => void go(2)}>{copy.configure}</button>
          </div>{cover}</div>}
        </fieldset>
      </form>
      {busy && <div className={styles.row}><p role="status">{copy.composing}</p><button type="button" onClick={() => { stop(); setStatus(copy.cancelled); }}>{copy.cancel}</button></div>}
      <p className={styles.status} role="status">{status}</p>
    </main>
    <footer className={styles.storage}><div><label className={styles.check}><input type="checkbox" checked={draft.enabled} disabled={!!draft.problem || busy} onChange={(event) => void draft.toggle(event.target.checked)} />{copy.save}</label><p className={styles.note}>{copy.storageNotice}</p></div>
      <p role="status">{draft.message}</p>{draft.problem && <div className={styles.storageProblem} role="status"><p>{copy.problems[draft.problem]}</p>
        {['ready', 'conflict'].includes(draft.problem) && <button type="button" disabled={busy} onClick={() => void draft.load()}>{draft.problem === 'conflict' ? copy.loadOther : copy.restore}</button>}
        {draft.problem === 'conflict' && <button type="button" disabled={busy} onClick={() => void draft.overwrite()}>{copy.overwrite}</button>}
      </div>}
      <button type="button" className={styles.quiet} disabled={draft.problem === 'deleting'} onClick={() => void draft.remove()}>{copy.removeDraft}</button>
    </footer>
  </>;
}
