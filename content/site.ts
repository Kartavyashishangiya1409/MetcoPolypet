// Single source of truth for NAP (name, address, phone) and company facts.
// Every value in [brackets] is a PLACEHOLDER awaiting real data from the client — see TODO.md.

export const site = {
  name: 'Metco Polypet',
  legalName: 'Metco Polypet Pvt. Ltd.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.metcopolypet.com').replace(/\/$/, ''),
  tagline: "PET preforms for India's bottlers.",
  description: 'Manufacturer of PET preforms for packaged drinking water.',
  locale: 'en_IN',

  phone: {
    display: '+91 99797 67660',
    tel: '+919979767660',
  },
  whatsapp: {
    label: 'Message us',
    // Derived from the phone number; override if WhatsApp uses a different number.
    href: 'https://wa.me/919979767660',
  },
  email: {
    info: 'info@metcopolypet.com',
  },

  address: {
    street: 'Shed No - 3, Shanti dham, Global Business Park',
    city: 'Veraval, Shapar',
    region: 'Gujarat',
    postalCode: '360024',
    country: 'India',
    countryCode: 'IN',
    /** Short form used in the footer */
    short: 'Shapar, Gujarat, India',
    /** Second line on the contact page */
    cityLine: 'Veraval, Shapar, Gujarat 360024, India',
  },
  hours: {
    display: 'Mon – Sat, 9:30 – 18:30 IST',
    schema: 'Mo-Sa 09:30-18:30',
  },
  // Plant pin — resolved from https://maps.app.goo.gl/3HiLWVqApd7DsFgY8 (METCO POLYPET PVT. LTD.)
  geo: { lat: 22.1421693, lng: 70.7940756 },
  /** Public Google Maps link used by the map card's "Get Directions". */
  mapLink: 'https://maps.app.goo.gl/3HiLWVqApd7DsFgY8',

  gstin: '[00XXXXX0000X0X0]',
  foundingYear: '2026',
  copyrightYear: 2026,

  socials: [{ label: 'Instagram', href: 'https://www.instagram.com/metcopolypet' }],
} as const;

export const nav = [
  { href: '/', label: 'Home', transition: 'Home' },
  { href: '/about', label: 'About Us', transition: 'About' },
  { href: '/products', label: 'Products', transition: 'Products' },
  { href: '/contact', label: 'Contact Us', transition: 'Contact' },
] as const;

export function transitionLabel(pathname: string): string {
  if (pathname.startsWith('/products')) return 'Products';
  return nav.find((n) => n.href === pathname)?.transition ?? 'Home';
}

export const absoluteUrl = (path = '/') => site.url + (path === '/' ? '' : path);

export const mapSrc = site.geo
  ? `https://maps.google.com/maps?q=${site.geo.lat},${site.geo.lng}&z=14&output=embed`
  : 'https://maps.google.com/maps?q=India&z=5&output=embed';
