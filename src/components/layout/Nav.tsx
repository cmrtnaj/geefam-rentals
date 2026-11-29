import { Logo } from '@/components/brand/Logo';
import { NAV_LINKS } from '@/data/content';

export function Nav() {
  return (
    <header className="container nav">
      <Logo />
      <nav className="nav-links" aria-label="Main navigation">
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <a className="btn btn-primary" href="#booking">
        Request a booking <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
