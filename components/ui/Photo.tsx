import s from './Photo.module.scss';

type Props = {
  /** Output id from scripts/convert-photos.mjs, e.g. "infra-1" */
  id: string;
  alt: string;
  /** `sizes` attribute for the 1x/2x srcset */
  sizes?: string;
  priority?: boolean;
  className?: string;
};

const WIDTHS = [480, 960] as const;
/** Bump when source photographs are replaced so browsers fetch the new files. */
const VERSION = 2;
const srcSet = (id: string, ext: 'avif' | 'webp') =>
  WIDTHS.map((w) => `/images/photos/${id}-${w}.${ext}?v=${VERSION} ${w}w`).join(', ');

/** Responsive photograph (AVIF with WebP fallback) that fills its positioned parent. */
export function Photo({ id, alt, sizes = '100vw', priority, className }: Props) {
  return (
    <picture className={[s.picture, className].filter(Boolean).join(' ')}>
      <source type="image/avif" srcSet={srcSet(id, 'avif')} sizes={sizes} />
      <img
        src={`/images/photos/${id}-960.webp?v=${VERSION}`}
        srcSet={srcSet(id, 'webp')}
        sizes={sizes}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={s.cover}
      />
    </picture>
  );
}
