import { HERO } from '@/data/content';

export function Hero() {
  return (
    <section className="container hero" id="home">
      <div>
        <div className="eyebrow">{HERO.eyebrow}</div>
        <h1>
          Set the table for
          <br />
          memories that last <em>a lifetime.</em>
        </h1>
        <p className="hero-copy">{HERO.copy}</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#rentals">
            Explore rentals <span aria-hidden="true">↓</span>
          </a>
          <a className="btn btn-outline" href="#booking">
            Check availability
          </a>
        </div>
        <div className="trust">
          {HERO.trust.map((point) => (
            <span key={point}>
              <b>✓</b>
              {` ${point}`}
            </span>
          ))}
        </div>
      </div>
      <div className="hero-art" aria-label={HERO.artLabel}>
        <div className="art-panel">
          <img
            className="hero-logo"
            src="logo-large.png"
            alt={HERO.logoAlt}
            width="1000"
            height="1000"
          />
        </div>
        {HERO.notes.map((note) => (
          <div key={note.className} className={`float-note ${note.className}`}>
            <strong>{note.title}</strong>
            <small>{note.text}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
