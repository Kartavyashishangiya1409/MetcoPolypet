import type { Product } from '@/content/products';
import { Photo } from '@/components/ui/Photo';
import s from './Catalogue.module.scss';

/** Catalogue card. Informational only — the card is not a link. */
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
        <h3 className={s.name}>{p.name}</h3>
      </div>
    </article>
  );
}
