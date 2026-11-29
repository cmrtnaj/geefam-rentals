import { CalendarDays, ClipboardList, Package, Wallet, type LucideIcon } from 'lucide-react';
import { SECTIONS } from '@/data/admin';
import type { AdminSection } from '@/types/admin';

const ICONS: Record<AdminSection, LucideIcon> = {
  cal: CalendarDays,
  bk: ClipboardList,
  pr: Package,
  fin: Wallet,
};

interface SidebarProps {
  section: AdminSection;
  onSelect: (section: AdminSection) => void;
}

/** The left bar: one icon button per section, and the logo. */
export function Sidebar({ section, onSelect }: SidebarProps) {
  return (
    <nav className="side">
      {SECTIONS.map(({ id, title, icon }) => {
        const Icon = ICONS[id];
        return (
          <button
            key={id}
            data-p={id}
            className={section === id ? 'on' : undefined}
            title={title}
            onClick={() => onSelect(id)}
          >
            <Icon data-lucide={icon} />
          </button>
        );
      })}
      <img src="logo.png" alt="GeeFam" />
    </nav>
  );
}
