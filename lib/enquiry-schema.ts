import { z } from 'zod';
import { products } from '@/content/products';

// Same rules and messages as the design's submit(). Runs entirely in the browser.
export const productOptions = [...products.map((p) => p.name), 'Custom'];

export const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Please enter your name')
    .min(2, 'Please enter at least 2 characters')
    .max(120),
  company: z
    .string()
    .trim()
    .min(1, 'Company name is required')
    .min(2, 'Please enter at least 2 characters')
    .max(160),
  email: z
    .string()
    .trim()
    .max(200)
    .regex(
      /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
      'Enter a valid work email',
    ),
  phone: z
    .string()
    .trim()
    .max(30, 'Enter a valid phone number')
    .regex(/^\+?[\d\s().-]+$/, 'Enter a valid phone number')
    .refine((v) => {
      const digits = v.replace(/\D/g, '');
      return digits.length >= 8 && digits.length <= 15;
    }, 'Enter a valid phone number'),
  product: z
    .string()
    .trim()
    .refine((v) => v === '' || productOptions.includes(v), 'Select a preform from the list'),
  qty: z.string().trim().max(80),
  message: z.string().trim().max(3000),
});

export type Enquiry = z.infer<typeof enquirySchema>;
export type EnquiryField = keyof Enquiry;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const FIELDS: EnquiryField[] = [
  'name',
  'company',
  'email',
  'phone',
  'product',
  'qty',
  'message',
];

export function readEnquiry(fd: FormData) {
  return Object.fromEntries(FIELDS.map((k) => [k, String(fd.get(k) ?? '')])) as Enquiry;
}

/** First error message per field */
export function validateEnquiry(values: Enquiry) {
  const r = enquirySchema.safeParse(values);
  if (r.success) return { data: r.data, errors: null };
  const errors: EnquiryErrors = {};
  for (const issue of r.error.issues) {
    const k = issue.path[0] as EnquiryField;
    errors[k] ??= issue.message;
  }
  return { data: null, errors };
}

/** Validate a single field, so inline errors update live while the visitor types. */
export function validateEnquiryField(field: EnquiryField, value: string) {
  const r = enquirySchema.shape[field].safeParse(value);
  return r.success ? null : (r.error.issues[0]?.message ?? 'Invalid value');
}
