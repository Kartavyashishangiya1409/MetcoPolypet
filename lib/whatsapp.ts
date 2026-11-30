import { site } from '@/content/site';
import type { Enquiry } from './enquiry-schema';

/** Plain-text version of an enquiry, ready to prefill a WhatsApp chat. */
export function enquiryWhatsappText(enquiry: Enquiry) {
  return [
    'New enquiry from the website',
    '',
    `Name: ${enquiry.name}`,
    `Company: ${enquiry.company}`,
    `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone}`,
    `Preform: ${enquiry.product || '—'}`,
    `Monthly quantity: ${enquiry.qty || '—'}`,
    '',
    'Message:',
    enquiry.message || '(no message)',
  ].join('\n');
}

/** wa.me link that opens a chat with sales, prefilled with the enquiry. */
export function enquiryWhatsappHref(enquiry: Enquiry) {
  return `${site.whatsapp.href}?text=${encodeURIComponent(enquiryWhatsappText(enquiry))}`;
}
