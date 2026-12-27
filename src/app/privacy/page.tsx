import type { Metadata } from 'next';
import { privacy } from '@/content/privacy';

export const metadata: Metadata = { title: 'Політика приватності — Yours in Story' };
export default function PrivacyPage() {
  return <main id="main" className="container legal"><h1>{privacy.title}</h1><p>{privacy.updated}</p><p>{privacy.intro}</p>
    {privacy.sections.map((section) => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
    <ul>{privacy.links.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>
  </main>;
}
