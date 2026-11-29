import { ContactIcon } from '@/components/contact/ContactIcon';
import type { ContactCardData } from '@/data/contact';

export function ContactCard({ card }: { card: ContactCardData }) {
  return (
    <a
      className="contact-card"
      href={card.href}
      target={card.external ? '_blank' : undefined}
      rel={card.external ? 'noopener' : undefined}
    >
      <span className="contact-icon">
        <ContactIcon name={card.icon} />
      </span>
      <span>
        <small>{card.label}</small>
        <strong>{card.value}</strong>
      </span>
    </a>
  );
}
