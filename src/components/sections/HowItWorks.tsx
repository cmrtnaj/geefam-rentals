import { STEPS } from '@/data/content';

export function HowItWorks() {
  return (
    <section className="steps section" id="how-it-works">
      <div className="container">
        <div className="eyebrow">{STEPS.eyebrow}</div>
        <h2>{STEPS.title}</h2>
        <p className="section-sub">{STEPS.intro}</p>
        <div className="steps-grid">
          {STEPS.items.map((step) => (
            <div key={step.num}>
              <div className="step-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
