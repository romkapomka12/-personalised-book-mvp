import { uk } from '@/content/uk';
import { RequestForm } from '@/features/requests/request-form';
import { ButtonLink } from '@/components/ui/button-link';
import { BookPreview } from '@/components/book-preview';

export default function HomePage() {
  const copy = uk.landing;
  return <main id="main">
    <section className="container hero" aria-labelledby="hero-heading">
      <div><p className="eyebrow">{copy.eyebrow}</p><h1 id="hero-heading">{copy.title}</h1><p className="intro">{copy.description}</p>
        <ButtonLink href="#request">{copy.cta}</ButtonLink><p className="field-help hero-note">{copy.note}</p>
      </div><BookPreview />
    </section>
    <section id="how-it-works" className="container steps-section" aria-labelledby="steps-heading">
      <h2 id="steps-heading">{copy.stepsTitle}</h2><div className="steps-grid">{copy.steps.map((step, index) => <article key={step.title}>
        <span className="step-number" aria-hidden="true">0{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p>
      </article>)}</div>
    </section>
    <section id="request" className="request-section" aria-labelledby="request-heading"><div className="container request-layout">
      <div><p className="eyebrow">{uk.requestPage.eyebrow}</p><h2 id="request-heading">{uk.requestPage.title}</h2><p className="intro">{uk.requestPage.description}</p><p className="field-help">{uk.requestPage.localPhoto}</p></div>
      <RequestForm />
    </div></section>
  </main>;
}
