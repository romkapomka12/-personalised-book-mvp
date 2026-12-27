'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { uk } from '@/content/uk';
import { requestSchema, notificationStatusSchema, validatePhoto, type BookRequestInput, type BookRequest, type RequestResult } from '@/lib/requests/schema';

const resultSchema = z.object({ requestId: z.string().uuid(), notification: notificationStatusSchema });

export function RequestForm() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BookRequestInput, unknown, BookRequest>({
    resolver: zodResolver(requestSchema),
    defaultValues: { email: '', parentName: '', childName: '', childAge: 6, bookLanguage: 'uk', bookTheme: 'space', childInterests: '', company: '' },
  });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [status, setStatus] = useState('');
  const [result, setResult] = useState<RequestResult | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const photoUrlRef = useRef<string | null>(null);
  const busy = useRef(false);
  const operation = useRef<{ key: string; body: string } | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  function clearPhoto() {
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    photoUrlRef.current = null;
    setPhotoUrl(null);
    setPhotoError('');
    if (photoInput.current) photoInput.current.value = '';
  }
  useEffect(() => {
    const clearOnExit = () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    };
    window.addEventListener('pagehide', clearOnExit);
    return () => { window.removeEventListener('pagehide', clearOnExit); clearOnExit(); };
  }, []);

  async function onSubmit(data: BookRequest) {
    if (busy.current) return;
    if (photoError) { setStatus(uk.form.photoInvalid); return; }
    const body = JSON.stringify(data); // Strict schema: no file, filename, URL or photo metadata.
    // Keep the operation key after ambiguous network failures, including edited forms.
    // The server rejects changed payloads rather than accidentally creating a second request.
    operation.current ??= { key: crypto.randomUUID(), body };
    busy.current = true;
    setStatus(uk.form.submitting);
    setResult(null);
    try {
      const response = await fetch('/api/requests', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': operation.current.key },
        body, signal: AbortSignal.timeout(25_000),
      });
      if (!response.ok) {
        // These responses guarantee that this attempt did not create a record.
        if ([400, 403, 413, 415, 429].includes(response.status)) operation.current = null;
        setStatus(response.status === 429 ? uk.form.rateLimit : response.status === 409 ? uk.form.conflict : response.status === 503 ? uk.form.unavailable : uk.form.invalid);
        return;
      }
      const saved = resultSchema.parse(await response.json());
      setResult(saved);
      setStatus(['accepted', 'sent'].includes(saved.notification) ? uk.form.success : uk.form.emailPending);
      operation.current = null;
      reset();
      clearPhoto();
    } catch {
      setStatus(uk.form.error);
    } finally {
      busy.current = false;
      statusRef.current?.focus();
    }
  }

  function fieldError(name: keyof BookRequestInput) {
    const error = errors[name];
    return error ? <span className="field-error" id={`${name}-error`}>{error.message}</span> : null;
  }
  const errorProps = (name: keyof BookRequestInput) => ({
    'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return <form onSubmit={(event) => { void handleSubmit(onSubmit)(event); }} className="request-form" noValidate aria-busy={isSubmitting}>
    <fieldset disabled={isSubmitting} className="form-grid">
      <label>{uk.form.email}<input type="email" autoComplete="email" maxLength={254} placeholder={uk.form.emailPlaceholder} {...register('email')} {...errorProps('email')} />{fieldError('email')}</label>
      <label>{uk.form.parentName}<input autoComplete="name" maxLength={100} placeholder={uk.form.parentPlaceholder} {...register('parentName')} {...errorProps('parentName')} />{fieldError('parentName')}</label>
      <label>{uk.form.childName}<input maxLength={60} autoComplete="off" placeholder={uk.form.childPlaceholder} {...register('childName')} {...errorProps('childName')} />{fieldError('childName')}</label>
      <label>{uk.form.childAge}<input type="number" min={3} max={8} step={1} inputMode="numeric" {...register('childAge', { valueAsNumber: true })} {...errorProps('childAge')} />{fieldError('childAge')}</label>
      <label>{uk.form.bookLanguage}<select {...register('bookLanguage')} {...errorProps('bookLanguage')}>{Object.entries(uk.languages).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{fieldError('bookLanguage')}</label>
      <label>{uk.form.bookTheme}<select {...register('bookTheme')} {...errorProps('bookTheme')}>{Object.entries(uk.themes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{fieldError('bookTheme')}</label>
      <label className="full-width">{uk.form.childInterests}<textarea rows={4} maxLength={500} placeholder={uk.form.interestsPlaceholder} {...register('childInterests')} {...errorProps('childInterests')} />{fieldError('childInterests')}</label>
      <div className="full-width photo-field">
        <label>{uk.form.photo}<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" ref={photoInput} aria-describedby="photo-help photo-error" onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
          photoUrlRef.current = null;
          setPhotoUrl(null);
          setPhotoError('');
          if (!file) return;
          const error = validatePhoto(file);
          if (error) { setPhotoError(error); return; }
          const url = URL.createObjectURL(file);
          photoUrlRef.current = url;
          setPhotoUrl(url);
        }} /></label>
        <p id="photo-help" className="field-help">{uk.form.photoHelp}</p>
        <div className="photo-preview" aria-live="polite">
          {/* A native img keeps the blob URL local; no image optimization server is used. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photoUrl ? <img src={photoUrl} alt={uk.form.photoAlt} onError={() => {
            if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
            photoUrlRef.current = null;
            setPhotoUrl(null);
            setPhotoError(uk.form.photoDecodeError);
          }} /> : <span>{uk.form.photoEmpty}</span>}
        </div>
        <p id="photo-error" className="field-error" role={photoError ? 'alert' : undefined}>{photoError}</p>
        <button type="button" className="text-button" onClick={clearPhoto}>{uk.form.removePhoto}</button>
      </div>
      <div className="honeypot" aria-hidden="true"><label>{uk.form.company}<input tabIndex={-1} autoComplete="off" {...register('company')} /></label></div>
      <label className="consent full-width"><input type="checkbox" {...register('privacyConsent')} {...errorProps('privacyConsent')} /><span>{uk.form.consentBefore} <a href="/privacy" target="_blank" rel="noopener">{uk.form.consentLink}</a> {uk.form.consentAfter}</span></label>
      <div className="full-width">{fieldError('privacyConsent')}</div>
      <button type="submit" className="button full-width">{isSubmitting ? uk.form.submitting : uk.form.submit}<span aria-hidden="true">↗</span></button>
    </fieldset>
    <div className="form-status" role="status" aria-live="polite" tabIndex={-1} ref={statusRef}>
      {status && <p>{status}</p>}
      {result && <p>{uk.form.idLabel}: <strong>{result.requestId}</strong></p>}
    </div>
  </form>;
}
