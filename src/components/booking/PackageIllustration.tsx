const CHAIR_XS = [30, 67, 104, 141, 178];

/** The drawing on a package card: five chairs over one or two tables. */
export function PackageIllustration({ rows }: { rows: number }) {
  const tableTop =
    rows === 1
      ? 'M22 91 H218 L205 110 H35 Z'
      : 'M22 91 H218 L205 110 H35 Z M22 121 H218 L205 140 H35 Z';
  return (
    <svg viewBox="0 0 240 170" aria-label="Chair and table package illustration">
      <g fill="#fff" stroke="#b8c2b8" strokeWidth="3">
        {CHAIR_XS.map((x) => (
          <rect key={x} x={x} y="24" width="30" height="48" rx="7" />
        ))}
      </g>
      <path d={tableTop} fill="#fff" stroke="#b8c2b8" strokeWidth="3" />
      {rows === 1 ? (
        <path d="M48 110 L43 151 M192 110 L197 151" stroke="#778777" strokeWidth="5" />
      ) : (
        <path
          d="M48 110 L43 151 M192 110 L197 151 M48 140 L43 158 M192 140 L197 158"
          stroke="#778777"
          strokeWidth="4"
        />
      )}
    </svg>
  );
}
