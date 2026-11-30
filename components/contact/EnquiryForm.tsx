'use client';

import { Suspense, useActionState, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { submitEnquiry } from '@/app/contact/actions';
import {
  readEnquiry,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryState,
} from '@/lib/enquiry-schema';
import { formFields } from '@/content/contact';
import { getProduct } from '@/content/products';
import { enquiryWhatsappHref } from '@/lib/whatsapp';
import { NeckSelect } from './NeckSelect';
import s from './Contact.module.scss';

const initial: EnquiryState = { status: 'idle' };

/** Enquiry form. `?product=<slug>` (from a product's "Request quote") pre-selects the preform. */
export function EnquiryForm() {
  // Remounting resets the action state ("Send another enquiry").
  const [round, setRound] = useState(0);
  return <Form key={round} onReset={() => setRound(round + 1)} />;
}

/**
 * Applies ?product=<slug> to the select after hydration. Kept in its own Suspense boundary so the
 * form itself always renders in the same position (static HTML, and no-JS server action replies).
 */
function Prefill({ onFind }: { onFind: (name: string) => void }) {
  const slug = useSearchParams().get('product');
  const name = (slug && getProduct(slug)?.name) || '';
  useEffect(() => {
    if (name) onFind(name);
  }, [name, onFind]);
  return null;
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const [product, setProduct] = useState('');
  const [clientErrors, setClientErrors] = useState<EnquiryErrors | null>(null);
  const errors = clientErrors ?? state.errors ?? {};
  const v = state.values ?? {};

  // Restore the chosen preform when the server sends the form back with errors.
  useEffect(() => {
    if (state.values?.product) setProduct(state.values.product);
  }, [state.values?.product]);

  if (state.status === 'sent') {
    return (
      <div className={s.sent} role="status">
        <span className={s.sentLabel}>Enquiry received</span>
        <div className={s.sentBody}>
          <p className={s.sentTitle}>Thank you. We&apos;ll reply within one working day.</p>
          <p className={s.sentNote}>A copy has been sent to your email.</p>
        </div>
        <button type="button" className={s.again} onClick={onReset}>
          Send another enquiry
        </button>
      </div>
    );
  }

  // Instant client-side check with the same schema; the server re-validates.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const values = readEnquiry(new FormData(e.currentTarget));
    const { errors: found } = validateEnquiry(values);
    if (found) {
      e.preventDefault();
      setClientErrors(found);
      const first = Object.keys(found)[0];
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setClientErrors(null);
    // Mirror the enquiry into a WhatsApp chat with sales. Opening it here, inside the submit
    // gesture, avoids popup blockers; the server action still sends the email as before.
    window.open(enquiryWhatsappHref(values), '_blank', 'noopener,noreferrer');
  };

  return (
    <form action={action} onSubmit={onSubmit} noValidate className={s.form} aria-busy={pending}>
      {formFields.map((f) => (
        <label key={f.name} className={s.field}>
          <span className={s.label}>{f.label}</span>
          <input
            name={f.name}
            type={f.type}
            autoComplete={f.ac}
            placeholder={f.ph}
            defaultValue={v[f.name]}
            required
            aria-invalid={!!errors[f.name]}
            aria-describedby={`err-${f.name}`}
            className={`${s.input} ${errors[f.name] ? s.invalid : ''}`}
          />
          <span id={`err-${f.name}`} className={s.err} aria-live="polite">
            {errors[f.name] ?? ''}
          </span>
        </label>
      ))}

      <label className={s.field}>
        <span className={s.label}>Preform / neck finish</span>
        <Suspense fallback={null}>
          <Prefill onFind={setProduct} />
        </Suspense>
        <NeckSelect
          name="product"
          value={product}
          onChange={setProduct}
          invalid={!!errors.product}
        />
      </label>

      <label className={s.field}>
        <span className={s.label}>Monthly quantity</span>
        <input
          name="qty"
          placeholder="e.g. 5,00,000 pcs"
          defaultValue={v.qty}
          className={s.input}
        />
      </label>

      <label className={`${s.field} ${s.full}`}>
        <span className={s.label}>Message</span>
        <textarea
          name="message"
          rows={4}
          placeholder="Bottle volume, colour, delivery location, timelines"
          defaultValue={v.message}
          className={s.textarea}
        />
      </label>

      {/* Honeypot — hidden from people and assistive tech, tempting to bots */}
      <div className={s.hp} aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className={`${s.full} ${s.submitRow}`}>
        {errors.form ? (
          <span className={s.formErr} role="alert">
            {errors.form}
          </span>
        ) : (
          <span className={s.hint}>Attach drawings by replying to our confirmation email.</span>
        )}
        <button type="submit" className={s.submit} disabled={pending}>
          {pending ? 'Sending…' : 'Send enquiry →'}
        </button>
      </div>
    </form>
  );
}
