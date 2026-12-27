import { uk } from '@/content/uk';

export function BookPreview() {
  const copy = uk.landing;
  return <figure className="book-preview" aria-label={copy.previewLabel}>
    <div className="sample-cover" aria-hidden="true">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none"><path d="M20 9c-5-3-10-3-15-2v24c6-1 10 0 15 3m0-25c5-3 10-3 15-2v24c-6-1-10 0-15 3V9Z" stroke="currentColor" strokeWidth="1.5" /></svg>
      <p>{copy.previewTitle}</p><span>{copy.previewSubtitle}</span>
    </div>
    <figcaption><strong>{copy.previewLabel}</strong><p>{copy.previewNote}</p></figcaption>
  </figure>;
}
