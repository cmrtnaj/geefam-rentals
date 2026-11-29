import { PackageCard } from '@/components/booking/PackageCard';
import { CATALOG } from '@/data/content';
import { PACKAGES } from '@/data/packages';
import { useBooking } from '@/state/useBooking';

/** The package catalog ("Choose your setup"). */
export function Packages() {
  const { choosePackage } = useBooking();
  return (
    <section className="catalog section" id="rentals">
      <span className="section-tag">{CATALOG.tag}</span>
      <div className="container">
        <div className="section-head">
          <div>
            <h2>{CATALOG.title}</h2>
            <p className="section-sub">{CATALOG.intro}</p>
          </div>
        </div>
        <div className="product-grid" id="productGrid">
          {PACKAGES.map((p) => (
            <PackageCard key={p.id} pkg={p} onChoose={choosePackage} />
          ))}
        </div>
      </div>
    </section>
  );
}
