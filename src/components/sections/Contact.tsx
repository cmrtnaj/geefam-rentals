import { ContactCard } from '@/components/contact/ContactCard';
import { CONTACT_CARDS } from '@/data/contact';
import { CONTACT_SECTION } from '@/data/content';

/** Contact information */
export function Contact() {
  return (
    <section className="contact section" id="contact">
      <div className="container">
        <div className="eyebrow">{CONTACT_SECTION.eyebrow}</div>
        <h2>{CONTACT_SECTION.title}</h2>
        <p className="section-sub">{CONTACT_SECTION.intro}</p>
        <div className="contact-grid">
          {CONTACT_CARDS.map((card) => (
            <ContactCard key={card.icon} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
