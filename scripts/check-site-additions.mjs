import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = 'http://127.0.0.1:4321';
const out = 'reference/additions';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const missing = [];
    page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) missing.push(r.url()); });
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.doral-aerospace-card').count(), 1);
    assert.equal(await page.locator('.doral-fire-protection-menu-item a').evaluateAll(links => new Set(links.map(a=>a.pathname)).size), 2);
    const card = page.locator('.doral-aerospace-card');
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const target = await card.locator('h2 a').getAttribute('href');
    assert.equal(target, '/kategorija-izdelka/barve-in-premazi-za-kovino/letalski-programi/');
    assert.equal(await card.locator('h2 a').getAttribute('target'), null);
    const aviationPage = await page.request.get(base + target);
    assert.equal(aviationPage.status(), 200);
    const aviationHtml = await aviationPage.text();
    assert.match(aviationHtml, /class="doral-aviation-page"/);
    assert.match(aviationHtml, /Akzonobel-Aerospace-Q4-2025-QPL\.pdf/);
    await page.screenshot({ path: `${out}/aerospace-${width}.png` });
    const aeroBox = await card.boundingBox();
    const aerospaceImage = await card.locator('img').boundingBox();
    const neighboringImage = await page.locator('img.wp-image-18047').boundingBox();
    const bottomColumns = page.locator('.doral-topics-bottom-row > .elementor-container > .elementor-row > .elementor-column');
    assert.equal(await bottomColumns.count(), 4);
    if (width > 991) {
      assert.ok(Math.abs(aerospaceImage.y - neighboringImage.y) < 1, `${width}px: Aerospace and the other topics must share one row`);
    } else {
      assert.ok(Math.abs(aerospaceImage.x - neighboringImage.x) < 1, `${width}px: Aerospace x=${aerospaceImage.x}, existing x=${neighboringImage.x}`);
    }
    assert.ok(Math.abs(aerospaceImage.width - neighboringImage.width) < 1, `${width}px: Aerospace width=${aerospaceImage.width}, existing width=${neighboringImage.width}`);
    results.push({ width, area: 'aerospace', box: aeroBox });
    const awards = page.locator('.doral-certifications');
    await awards.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    assert.equal(await awards.locator('img').count(), 5);
    assert.deepEqual(await awards.locator('img').evaluateAll(images => images.map(img => img.complete && img.naturalWidth > 0)), [true, true, true, true, true]);
    await page.screenshot({ path: `${out}/footer-${width}.png` });
    await page.goto(base + '/kontakt/', { waitUntil: 'networkidle' });
    const contacts = page.locator('.doral-hitri-kontakti');
    await contacts.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    assert.equal(await contacts.locator('article').count(), 3);
    assert.equal(await contacts.locator('a[href="tel:+38659335340"]').count(), 1);
    assert.equal(await contacts.locator('a[href="mailto:info@doral.si"]').count(), 1);
    assert.equal(await page.getByRole('heading', { name: 'Tukaj smo za vas.', exact: true }).count(), 1);
    assert.equal(await page.getByText('Dominik Zupan', { exact: true }).count(), 1);
    const boxes = await contacts.locator('article').evaluateAll(elements => elements.map(el => { const r=el.getBoundingClientRect();return { x:r.x,y:r.y,w:r.width,h:r.height }; }));
    assert.ok(boxes.every(box => box.x >= 0 && box.x + box.w <= width + 1));
    if (width > 900) assert.equal(new Set(boxes.map(box=>box.y)).size, 1);
    else assert.equal(new Set(boxes.map(box=>box.x)).size, 1);
    await page.screenshot({ path: `${out}/contacts-${width}.png` });
    results.push({ width, area: 'contacts', boxes, missing });
    assert.deepEqual(missing, []);
    await page.close();
  }
  const page = await browser.newPage();
  for (const [prefix, internal, external, slug, title] of [
    ['/kategorija-izdelka/barve-in-premazi-za-les/', 'notranji-premazi', 'zunanji-premazi', 'protipozarna-lesna-zascita', 'Protipožarna lesna zaščita'],
    ['/en/product-category/paints-and-coatings-for-wood/', 'internal-coatings', 'external-coatings', 'fire-protection-for-wood', 'Fire protection for wood']
  ]) {
    for (const placement of [internal, external]) {
      const response = await page.goto(`${base}${prefix}${placement}/${slug}/`, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200);
      assert.equal(await page.getByRole('heading', { name: title, exact: true }).count(), 1);
      assert.equal(await page.locator('.doral-fire-protection-columns').count(), 1);
      assert.ok((await page.locator('.doral-fire-protection-body').innerText()).includes('Lorem ipsum'));
      assert.equal(await page.locator('.elementor-location-header').count(), 1);
      assert.equal(await page.locator('.elementor-location-footer').count(), 1);
    }
  }
  await page.goto(base + '/en/contact/', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('.doral-hitri-kontakt').count(), 3);
  assert.equal(await page.getByRole('heading', { name: 'We are here for you.', exact: true }).count(), 1);
  await page.close();
  await fs.writeFile(`${out}/report.json`, JSON.stringify(results, null, 2));
  console.log('Contacts, Aerospace PDF, awards, and fire-protection routes passed at desktop, tablet, and mobile sizes.');
} finally { await browser.close(); }
