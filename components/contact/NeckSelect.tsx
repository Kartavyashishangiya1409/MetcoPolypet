'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { productOptions } from '@/lib/enquiry-schema';
import s from './Contact.module.scss';

const OPTIONS = [
  { value: '', label: 'Select' },
  ...productOptions.filter((o) => o !== 'Custom').map((o) => ({ value: o, label: o })),
  { value: 'Custom', label: 'Custom design' },
];

type Props = {
  name: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
};

/**
 * Custom listbox styled like the rest of the site (the native select's OS menu cannot be themed).
 * A hidden input carries the value into the form action; keyboard and screen-reader semantics
 * follow the WAI-ARIA combobox pattern.
 */
export function NeckSelect({ name, value, onChange, invalid }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = OPTIONS.find((o) => o.value === value) ?? OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // Start keyboard navigation from the selected option whenever the list opens.
  useEffect(() => {
    if (open)
      setActive(
        Math.max(
          0,
          OPTIONS.findIndex((o) => o.value === value),
        ),
      );
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const choose = (v: string) => {
    onChange(v);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = OPTIONS.length - 1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => Math.min(last, Math.max(0, a + step)));
    } else if (e.key === 'Home' && open) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === 'End' && open) {
      e.preventDefault();
      setActive(last);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open) choose(OPTIONS[active].value);
      else setOpen(true);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={s.selectWrap}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid}
        className={`${s.selectTrigger} ${open ? s.selectOpen : ''} ${
          value === '' ? s.selectEmpty : ''
        }`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
      >
        <span>{current.label}</span>
        <svg
          className={s.chevron}
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          id={`${id}-list`}
          ref={listRef}
          role="listbox"
          className={s.options}
          // Keep the click from reaching the wrapping <label>, whose default action would
          // re-toggle the trigger and leave the list open.
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {OPTIONS.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={o.value === value}
              className={`${s.option} ${i === active ? s.optionActive : ''} ${
                o.value === value ? s.optionSelected : ''
              }`}
              onPointerMove={() => setActive(i)}
              onClick={() => choose(o.value)}
            >
              {o.label}
              {o.value === value && o.value !== '' && (
                <span aria-hidden="true" className={s.tick}>
                  ✓
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
