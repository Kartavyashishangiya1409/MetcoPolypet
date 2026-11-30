'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FIELDS,
  readEnquiry,
  validateEnquiry,
  validateEnquiryField,
  type EnquiryErrors,
  type EnquiryField,
} from '@/lib/enquiry-schema';
import { formFields } from '@/content/contact';
import { getProduct } from '@/content/products';
import { enquiryWhatsappHref } from '@/lib/whatsapp';
import { NeckSelect } from './NeckSelect';
import s from './Contact.module.scss';

/** Result of trying to open WhatsApp after a valid submit. */
type SendStatus = { kind: 'opened' } | { kind: 'blocked'; href: string } | null;

/** Enquiry form. `?product=<slug>` (from a product's "Request quote") pre-selects the preform. */
export function EnquiryForm() {
  const [product, setProduct] = useState('');
  const [clientErrors, setClientErrors] = useState<EnquiryErrors | null>(null);
  const [touched, setTouched] = useState<Partial<Record<EnquiryField, boolean>>>({});
  const [status, setStatus] = useState<SendStatus>(null);
  const errors = clientErrors ?? {};

  // Live per-field validation. An error appears once the field has content, already has an error,
  // or the visitor leaves it; then it updates or disappears on every keystroke.
  const checkField = (field: EnquiryField, value: string, force = false) => {
    setClientErrors((prev) => {
      if (!force && !touched[field] && value.trim() === '' && !prev?.[field]) return prev;
      const message = validateEnquiryField(field, value);
      const next = { ...(prev ?? {}) };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const onBlurField = (field: EnquiryField, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    checkField(field, value, true);
  };

  // Client-side check with the shared Zod schema. When the data is valid the enquiry is handed to
  // WhatsApp; nothing is emailed or posted to a server.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = readEnquiry(new FormData(e.currentTarget));
    const { data, errors: found } = validateEnquiry(values);

    if (!data) {
      const fieldErrors = found ?? {};
      setClientErrors(fieldErrors);
      setTouched(
        Object.fromEntries(FIELDS.map((f) => [f, true])) as Partial<Record<EnquiryField, boolean>>,
      );
      setStatus(null);
      const first = Object.keys(fieldErrors)[0];
      if (first) {
        e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      }
      return;
    }

    setClientErrors(null);
    setTouched({});
    const href = enquiryWhatsappHref(data);
    // Opened inside the submit event, so browsers treat it as part of the visitor's action.
    const win = window.open(href, '_blank');
    if (win) {
      // Keep the new tab from getting a handle on this page. We can't pass "noopener" to
      // window.open because browsers then return null even when the tab did open.
      try {
        win.opener = null;
      } catch {
        /* cross-origin window — already isolated in modern browsers */
      }
      setStatus({ kind: 'opened' });
    } else {
      setStatus({ kind: 'blocked', href });
    }

    // Start the next enquiry from a clean form. The WhatsApp message already holds this data.
    e.currentTarget.reset();
    setProduct('');
  };

  return (
    <form onSubmit={onSubmit} noValidate className={s.form}>
      {formFields.map((f) => (
        <label key={f.name} className={s.field}>
          <span className={s.label}>{f.label}</span>
          <input
            name={f.name}
            type={f.type}
            autoComplete={f.ac}
            placeholder={f.ph}
            required
            aria-invalid={!!errors[f.name]}
            aria-describedby={`err-${f.name}`}
            className={`${s.input} ${errors[f.name] ? s.invalid : ''}`}
            onChange={(e) => checkField(f.name, e.currentTarget.value)}
            onBlur={(e) => onBlurField(f.name, e.currentTarget.value)}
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
          onChange={(value) => {
            setProduct(value);
            checkField('product', value, true);
          }}
          invalid={!!errors.product}
        />
      </label>

      <label className={s.field}>
        <span className={s.label}>Monthly quantity</span>
        <input
          name="qty"
          placeholder="e.g. 5,00,000 pcs"
          className={s.input}
          onChange={(e) => checkField('qty', e.currentTarget.value)}
          onBlur={(e) => onBlurField('qty', e.currentTarget.value)}
        />
      </label>

      <label className={`${s.field} ${s.full}`}>
        <span className={s.label}>Message</span>
        <textarea
          name="message"
          rows={4}
          placeholder="Bottle volume, colour, delivery location, timelines"
          className={s.textarea}
          onChange={(e) => checkField('message', e.currentTarget.value)}
          onBlur={(e) => onBlurField('message', e.currentTarget.value)}
        />
      </label>

      <div className={`${s.full} ${s.submitRow}`}>
        <div className={s.sendStatus} aria-live="polite">
          {status?.kind === 'blocked' ? (
            <span className={`${s.hint} ${s.hintBlocked}`}>
              Your browser blocked the WhatsApp window.{' '}
              <a
                href={status.href}
                target="_blank"
                rel="noopener noreferrer"
                className={s.hintLink}
              >
                Open WhatsApp
              </a>{' '}
              to send your enquiry.
            </span>
          ) : status?.kind === 'opened' ? (
            <span className={s.hint}>
              WhatsApp has opened with your enquiry. Please press Send to submit it.
            </span>
          ) : (
            <span className={s.hint}>Your enquiry opens in WhatsApp, ready for you to send.</span>
          )}
        </div>
        <button type="submit" className={s.submit}>
          Send enquiry →
        </button>
      </div>
    </form>
  );
}

/**
 * Applies ?product=<slug> to the select after hydration. Kept in its own Suspense boundary so the
 * form itself always renders in the same position (static HTML).
 */
function Prefill({ onFind }: { onFind: (name: string) => void }) {
  const slug = useSearchParams().get('product');
  const name = (slug && getProduct(slug)?.name) || '';
  useEffect(() => {
    if (name) onFind(name);
  }, [name, onFind]);
  return null;
}
