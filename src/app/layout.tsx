import type { Metadata } from 'next';
import Link from 'next/link';
import { uk } from '@/content/uk';
import './globals.css';
import { ButtonLink } from '@/components/ui/button-link';

export const metadata: Metadata = {
  title: 'Yours in Story — персоналізовані дитячі книги',
  description: 'Персоналізована пригода для дітей 3–8 років українською або англійською мовою.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uk"><body>
    <a className="skip-link" href="#main">Перейти до вмісту</a>
    {process.env.APP_ENV !== 'production' && <div className="preview-notice">{uk.previewNotice}</div>}
    <header className="container site-nav"><Link className="brand" href="/">{uk.brand}<small>{uk.tagline}</small></Link><nav aria-label="Головна навігація" className="nav-links"><Link href="/#how-it-works" className="how-link">{uk.landing.howLink}</Link><ButtonLink href="/#request">{uk.landing.cta}</ButtonLink></nav></header>
    {children}
    <footer className="container site-footer"><span>© 2026 {uk.brand} · {uk.requestPage.prototype}</span><a href="/privacy">{uk.form.consentLink}</a><a href={`mailto:${uk.contact}`}>{uk.contact}</a></footer>
  </body></html>;
}
