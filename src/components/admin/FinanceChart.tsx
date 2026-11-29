import { useRef } from 'react';
import { axisLabel, chartScale, periodName, tickLabel } from '@/lib/finance';
import { formatPesoRounded as peso, plural } from '@/lib/money';
import type { FinanceRow } from '@/types/finance';

interface FinanceChartProps {
  by: 'day' | 'month';
  rows: FinanceRow[];
}

/** Bar chart: booked revenue per day or month (plain HTML columns, so it stretches with the page). */
export function FinanceChart({ by, rows }: FinanceChartProps) {
  const tipRef = useRef<HTMLDivElement>(null);
  const max = Math.max(0, ...rows.map((r) => r.v));

  // Chart tooltip: on hover or keyboard focus of a day/month column
  function showTip(target: EventTarget) {
    const tip = tipRef.current;
    if (!tip || !(target instanceof Element)) return;
    const col = target.closest<HTMLElement>('[data-k]');
    if (!col) return;
    const r = rows[Number(col.dataset.k)] as FinanceRow | undefined;
    if (!r) return;
    const line = (tag: string, text: string) => {
      const el = document.createElement(tag);
      el.textContent = text;
      return el;
    };
    tip.replaceChildren(
      line('strong', peso(r.v)),
      line('span', `${periodName(r.k, by)} · ${plural(r.n, 'booking')}`),
    );
    if (r.c.pending) tip.append(line('span', `+ ${peso(r.c.pending)} awaiting approval`));
    tip.hidden = false;
    const plotEl = col.closest('.fplot');
    const barEl = col.querySelector('.fbar');
    if (!plotEl || !barEl) return;
    const plot = plotEl.getBoundingClientRect(),
      cr = col.getBoundingClientRect(),
      bar = barEl.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(
        cr.left - plot.left + cr.width / 2 - tip.offsetWidth / 2,
        plot.width - tip.offsetWidth,
      ),
    );
    tip.style.left = x + 'px';
    tip.style.top = Math.max(-tip.offsetHeight, bar.top - plot.top - tip.offsetHeight - 8) + 'px';
  }

  // Leaving a column hides the tooltip, unless the pointer/focus moves straight to another column
  function hideTip(next: EventTarget | null) {
    const tip = tipRef.current;
    if (!tip) return;
    if (!(next instanceof Element && next.closest('[data-k]'))) tip.hidden = true;
  }

  let plot = null;
  if (max) {
    const { step, ticks, top } = chartScale(max);
    const every = Math.ceil(rows.length / 12),
      peak = rows.findIndex((r) => r.v === max);
    plot = (
      <div className="fplot">
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const pos = `${100 - (i / ticks) * 100}%`;
          return [
            <i key={'g' + i} className="fgl" style={{ top: pos }}></i>,
            <span key={'y' + i} className="fyl" style={{ top: pos }}>
              {axisLabel(step * i, top)}
            </span>,
          ];
        })}
        <div className="fcols">
          {rows.map((r, i) => {
            const pct = `${(r.v / top) * 100}%`,
              edge = i < rows.length * 0.15 ? ' l' : i >= rows.length * 0.85 ? ' r' : '';
            return (
              <button
                key={r.k}
                type="button"
                className="fcol"
                data-k={i}
                aria-label={`${periodName(r.k, by)}: ${peso(r.v)} from ${plural(r.n, 'booking')}`}
              >
                <span className={`fbar${r.v ? ' on' : ''}`} style={{ height: pct }}></span>
                {i === peak && (
                  <span className={`fpk${edge}`} style={{ bottom: pct }}>
                    {peso(r.v)}
                  </span>
                )}
                {/* every other label gets "alt" so phones can hide it (see the stylesheet) */}
                {i % every === 0 && (
                  <span className={`fxl${(i / every) % 2 ? ' alt' : ''}`}>
                    {tickLabel(r.k, i, by)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="ftip" id="ftip" hidden ref={tipRef}></div>
      </div>
    );
  }

  return (
    <div
      id="fchart"
      onPointerOver={(e) => showTip(e.target)}
      onPointerOut={(e) => hideTip(e.relatedTarget)}
      onFocus={(e) => showTip(e.target)}
      onBlur={(e) => hideTip(e.relatedTarget)}
    >
      {plot ?? <p className="fempty">No booked revenue in this period.</p>}
    </div>
  );
}
