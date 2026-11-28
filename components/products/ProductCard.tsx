import Link from 'next/link';
import type { Product } from '@/content/products';
import { Photo } from '@/components/ui/Photo';
import s from './Catalogue.module.scss';

/** Catalogue card. The whole card links to the standalone product page. */
export function ProductCard({ product: p }: { product: Product }) {
  return (
    <article className={s.card}>
      <div className={s.media}>
        <Photo
          id={p.photo}
          alt={`${p.name} PET preform`}
          sizes="(min-width: 1440px) 320px, (min-width: 700px) 33vw, 100vw"
        />
      </div>
      <div className={s.row}>
        <h3 className={s.name}>
          <Link href={`/products/${p.slug}`} className={s.link}>
            {p.name}
          </Link>
        </h3>
        <span className={s.weight}>{p.w}</span>
      </div>
    </article>
  );
}
