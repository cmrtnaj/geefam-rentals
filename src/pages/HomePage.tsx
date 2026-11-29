import { Footer } from '@/components/layout/Footer';
import { Nav } from '@/components/layout/Nav';
import { Booking } from '@/components/sections/Booking';
import { Contact } from '@/components/sections/Contact';
import { Hero } from '@/components/sections/Hero';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Packages } from '@/components/sections/Packages';

/** The public site's page: header, the five sections (#home … #contact) and the footer. */
export function HomePage() {
  return (
    <div id="app">
      <Nav />
      <main>
        <Hero />
        <Packages />
        <HowItWorks />
        <Booking />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
