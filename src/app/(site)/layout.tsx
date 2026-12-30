import Link from 'next/link';
import { uk } from '@/content/uk';
import { ButtonLink } from '@/components/ui/button-link';
import './site.css';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className="site-shell">
    <a className="skip-link" href="#main">Перейти до вмісту</a>
    {process.env.APP_ENV !== 'production' && <div className="preview-notice">{uk.previewNotice}</div>}
    <header className="container site-nav"><Link className="brand" href="/">{uk.brand}<small>{uk.tagline}</small></Link><nav aria-label="Головна навігація" className="nav-links"><Link href="/#how-it-works" className="how-link">{uk.landing.howLink}</Link><ButtonLink href="/#request">{uk.landing.cta}</ButtonLink></nav></header>
    {children}
    <footer className="container site-footer"><span>© 2026 {uk.brand} · {uk.requestPage.prototype}</span><a href="/privacy">{uk.form.consentLink}</a><a href={`mailto:${uk.contact}`}>{uk.contact}</a></footer>
  </div>;
}
