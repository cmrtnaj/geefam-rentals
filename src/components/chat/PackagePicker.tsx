import type { Package } from '@/types/package';

/** "Which package would you like to book?" — one button per package mentioned in the reply. */
export function PackagePicker({
  packages,
  onPick,
}: {
  packages: Package[];
  onPick: (pkg: Package) => void;
}) {
  return (
    <div className="gf-chat-pkgs">
      {packages.map((p) => (
        <button
          key={p.id}
          className="gf-chat-pkg"
          type="button"
          aria-label={'Book the ' + p.name + ' package'}
          onClick={() => onPick(p)}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}
