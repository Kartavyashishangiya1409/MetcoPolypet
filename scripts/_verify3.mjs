import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = 'C:/Users/Kartavya Shishangiya/AppData/Local/Temp/opencode/metco-shots';
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const base = 'http://localhost:3012';

const state = async (label) => {
  const data = await page.evaluate(() => {
    const el = document.getElementById('request-a-quote');
    const h = document.querySelector('header');
    return {
      hash: location.hash,
      scrollY: Math.round(window.scrollY),
      sectionTop: el ? Math.round(el.getBoundingClientRect().top) : null,
      headerBottom: h ? Math.round(h.getBoundingClientRect().bottom) : null,
    };
  });
  console.log(label, JSON.stringify(data));
};

// 1. Header CTA from the home page -> contact form.
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.getByRole('link', { name: 'Get a quote' }).click();
await page.waitForURL('**/contact#request-a-quote');
await page.waitForTimeout(3000);
await state('from home:');
await page.screenshot({ path: `${OUT}/quote-form-desktop.png` });

// 2. Header CTA while already on /contact, scrolled to the top.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }));
await page.waitForTimeout(500);
await page.getByRole('link', { name: 'Get a quote' }).click();
await page.waitForTimeout(2500);
await state('same page:');

// 3. Map card content + link.
const card = page.locator('a[aria-label^="Get directions"]').first();
console.log('card text:', (await card.innerText()).replace(/\n/g, ' | '));
console.log('card href:', await card.getAttribute('href'));

await page.setViewportSize({ width: 1280, height: 800 });
await page.goto(base + '/contact#request-a-quote', { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);
await state('direct link:');
await page.locator('a[aria-label^="Get directions"]').first().scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/map-card-desktop.png` });

for (const [w, h, name] of [
  [820, 900, 'tablet'],
  [390, 844, 'mobile'],
  [320, 700, 'mobile-xs'],
]) {
  await page.setViewportSize({ width: w, height: h });
  await page.goto(base + '/contact#request-a-quote', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const c = page.locator('a[aria-label^="Get directions"]').last();
  await c.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const box = await c.boundingBox();
  const map = await c.evaluate((el) => {
    const r = el.parentElement.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  });
  console.log(`${name}: card ${Math.round(box.width)}x${Math.round(box.height)} in map ${map.w}x${map.h}`);
  await page.screenshot({ path: `${OUT}/map-card-${name}.png` });
}

await browser.close();
