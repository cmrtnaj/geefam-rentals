import { Fragment } from 'react';
import { PackageIllustration } from '@/components/booking/PackageIllustration';
import { formatPeso } from '@/lib/money';
import { packageContents } from '@/lib/pricing';
import type { Package } from '@/types/package';

/** A package description, with each "<br>" starting a new line. */
function Description({ text }: { text: string }) {
  return text.split(/<br\s*\/?>/i).map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}

interface PackageCardProps {
  pkg: Package;
  onChoose: (id: string) => void;
}

export function PackageCard({ pkg: p, onChoose }: PackageCardProps) {
  return (
    <article className="product">
      <div className={`product-visual ${p.tone}`}>
        <span className="product-tag">{`${p.pax} pax`}</span>
        {p.image ? (
          <img className="product-photo" src={p.image} alt={`${p.name} package`} />
        ) : (
          <PackageIllustration rows={p.rows} />
        )}
      </div>
      <div className="product-body">
        <div className="product-title">{p.name}</div>
        {p.description ? (
          <p className="product-desc">
            <Description text={p.description} />
          </p>
        ) : (
          <ul className="product-items">
            {packageContents(p).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <div className="product-foot">
          <div className="price">
            {`${formatPeso(p.price)} `}
            <small>/ day</small>
          </div>
          <button
            className="add-btn"
            type="button"
            data-package={p.id}
            onClick={() => onChoose(p.id)}
          >
            Choose +
          </button>
        </div>
      </div>
    </article>
  );
}
