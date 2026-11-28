// Converts the supplied PNG photographs (assets/*.png) into responsive AVIF/WebP files used by
// <Photo>. Run with `npm run convert:photos` whenever a photo is replaced.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT = path.join('public', 'images', 'photos');
const WIDTHS = [480, 960];

/** output id → source file in /assets */
const PHOTOS = {
  'infra-1': 'infra-Img1.png',
  'infra-2': 'infra-Img2.png',
  'infra-3': 'infra-Img3.png',
  'infra-4': 'infra-Img4.png',
  'leadership-1': 'leadership-Img1.png',
  'leadership-2': 'leadership-Img2.png',
  'leadership-3': 'leadership-Img3.png',
  'product-1': 'Product-Img1.png',
  'product-2': 'Product-Img2.png',
  'product-3': 'Product-Img3.png',
};

await mkdir(OUT, { recursive: true });

for (const [id, file] of Object.entries(PHOTOS)) {
  const src = path.join('assets', file);
  const { width } = await sharp(src).metadata();
  for (const w of WIDTHS) {
    const target = Math.min(w, width ?? w);
    const base = sharp(src).resize({ width: target });
    await base
      .clone()
      .avif({ quality: 55, effort: 6 })
      .toFile(path.join(OUT, `${id}-${w}.avif`));
    await base
      .clone()
      .webp({ quality: 80 })
      .toFile(path.join(OUT, `${id}-${w}.webp`));
    console.log(`${id}-${w}`);
  }
}
