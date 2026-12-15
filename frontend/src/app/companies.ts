// Company details shared by the footer and the legal pages (from the previous AscendQE site).

export interface SocialLink {
  name: string;
  href: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/ascenexaai/' },
  { name: 'X', href: 'https://x.com/AscenexaAI' },
  /*{ name: 'YouTube', href: 'https://www.youtube.com/@AscendQE' },*/
  { name: 'Facebook', href: 'https://www.facebook.com/AscenexaAI' },
  { name: 'Instagram', href: 'https://www.instagram.com/AscenexaAI' },
];

export const COMPANY_CONTACT = {
  email: 'hello@ascenexaai.com',
  phoneHref: 'tel:+917095970067',
  /** The office on Google Maps. */
  mapUrl: 'https://maps.app.goo.gl/mGt8scxaLDiWHsKB6',
  phoneLabel: '+91 70959 70067',
  address:
    'Manjeera Trinity Corporate, Ground Floor, Unit No. 03, KPHB PHASE-III, Kukatpally, Hyderabad, Telangana 500072',
};

/** The office address as shown line by line (About page "Our location"). */
export const OFFICE_ADDRESS_LINES = [
  'Manjeera Trinity Corporate',
  'Ground floor unit no 03,',
  'eSeva Ln, KPHB Phase 3, Kukatpally',
  'Hyderabad, Telangana 500072',
];
