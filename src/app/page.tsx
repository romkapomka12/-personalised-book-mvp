import { uk } from '@/content/uk';
import { RequestForm } from '@/features/requests/request-form';

// Intake foundation only. The complete landing awaits owner mockup approval.
export default function HomePage() {
  return <main id="main" className="request-section"><section className="container request-layout" aria-labelledby="request-heading">
    <div><p className="eyebrow">{uk.requestPage.eyebrow}</p><h1 id="request-heading">{uk.requestPage.title}</h1><p className="intro">{uk.requestPage.description}</p><p className="field-help">{uk.requestPage.localPhoto}</p></div>
    <RequestForm />
  </section></main>;
}
