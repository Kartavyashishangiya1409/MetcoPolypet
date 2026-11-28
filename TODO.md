# TODO — content the client must supply

Every value below is shown on the site in `[square brackets]` so it can't be mistaken for real
data. Edit the file listed, then redeploy. Nothing else needs to change: NAP (name, address,
phone) flows from `content/site.ts` into the header menu, footer, contact page, JSON-LD and
`/llms.txt`.

## Company details — `content/site.ts`

| Field                   | Value                                            | Used in                                                        |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| Phone (display + `tel`) | `+91 99797 67660` / `+919979767660`              | Menu, footer, contact, JSON-LD                                 |
| WhatsApp link           | `https://wa.me/919979767660`                     | Contact "Message us" (derived from phone; change if different) |
| Email                   | `info@metcopolypet.com`                          | Menu, footer, contact, JSON-LD, enquiry form                   |
| Street                  | `Shed No - 3, Shanti dham, Global Business Park` | Contact, JSON-LD address                                       |
| City / PIN              | `Veraval, Shapar, Gujarat 360024`                | Contact, JSON-LD                                               |
| Plant coordinates       | `22.1421693, 70.7940756`                         | Map embed                                                      |
| GSTIN                   | `[00XXXXX0000X0X0]`                              | JSON-LD `taxID` once real (not shown on the site)              |

## History, certifications, people — `content/about.ts`

- Milestones: the `[...]` descriptions (all four years are set to 2026 — adjust if the milestones span different years)
- Infrastructure: `[Number]` machines
- Certifications: ISO 9001:2015 `[Confirm]`, FSSC 22000 / ISO 22000 `[Confirm]` — remove any the company doesn't hold
- Leadership: three `[Name]` values (roles are already set)

## Other copy

- `content/home.ts` — story step 04: `[capacity]` preforms per day
- `content/faqs.ts` — `[MOQ]` pieces; `[and export to — confirm]`

## Photography & assets

- [x] **Leadership portraits** (3) — supplied and wired in `content/about.ts`
- [x] **Infrastructure photography** (4) — supplied and wired in `content/about.ts`
- [x] **Catalogue photography** (3) — supplied and wired in `content/products.ts`
- [ ] **Spec sheet PDFs** per product — add to `public/spec-sheets/` and map them in `SPEC_SHEETS` in `content/products.ts` (until then the link emails sales)
- [ ] _Optional:_ real plant photography (machines, mould shop, QC lab, warehouse, factory floor) to replace or sit alongside the 3D renders in Home › Manufacturing

## Before launch

- [ ] Set `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM` in Vercel
- [ ] Verify the sending domain in Resend
- [ ] Submit `https://www.metcopolypet.com/sitemap.xml` in Google Search Console
