import { renderOg, ogSize, ogContentType } from '@/lib/og';

// Static export: generate this metadata route at build time.
export const dynamic = 'force-static';
export const alt = 'Metco Polypet — 26/22 mm PET preforms';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({
    eyebrow: 'PET preform manufacturer · India',
    title: 'Precision in every preform.',
  });
}
