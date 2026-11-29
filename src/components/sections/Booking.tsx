import { ArrowUpRight, Check, Heart, type LucideIcon } from 'lucide-react';
import { BookingForm } from '@/components/booking/BookingForm';
import { BOOKING_INFO } from '@/data/content';

const BENEFIT_ICONS: Record<(typeof BOOKING_INFO.benefits)[number]['icon'], LucideIcon> = {
  check: Check,
  confirm: ArrowUpRight,
  heart: Heart,
};

/** "Check dates. Plan with ease." — the booking section with the request form. */
export function Booking() {
  return (
    <section className="section" id="booking">
      <div className="container booking-wrap">
        <div className="booking-info">
          <div className="eyebrow">{BOOKING_INFO.eyebrow}</div>
          <h2>
            Check dates.
            <br />
            Plan with ease.
          </h2>
          <p className="section-sub">{BOOKING_INFO.intro}</p>
          <div className="benefits">
            {BOOKING_INFO.benefits.map((b) => {
              const Icon = BENEFIT_ICONS[b.icon];
              return (
                <div key={b.title} className="benefit">
                  <span className="benefit-icon">
                    <Icon size={16} strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{b.title}</strong>
                    <br />
                    {b.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="form-card">
          <h3>{BOOKING_INFO.formTitle}</h3>
          <p className="form-intro">{BOOKING_INFO.formIntro}</p>
          <BookingForm />
        </div>
      </div>
    </section>
  );
}
