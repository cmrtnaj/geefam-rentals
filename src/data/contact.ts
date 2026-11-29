/** How customers reach GeeFam Rentals (the contact section's cards). */
export interface ContactCardData {
  icon: 'facebook' | 'phone' | 'map';
  href: string;
  label: string;
  value: string;
  /** Opens in a new tab. */
  external: boolean;
}

export const CONTACT_CARDS: readonly ContactCardData[] = [
  {
    icon: 'facebook',
    href: 'https://www.facebook.com/GeeFamRentals2026',
    label: 'Facebook',
    value: 'GeeFam Rentals',
    external: true,
  },
  {
    icon: 'phone',
    href: 'tel:09238733315',
    label: 'Phone number',
    value: '0923 873 3315',
    external: false,
  },
  {
    icon: 'map',
    href: 'https://maps.app.goo.gl/YNiGeayJkQkFCYFX8',
    label: 'Address',
    value:
      'Blk 61, Lot 25, Phase, Madapdap Resettlement, 1 San Fernando Ave, Dapdap, Mabalacat City, 2010 Pampanga',
    external: true,
  },
];
