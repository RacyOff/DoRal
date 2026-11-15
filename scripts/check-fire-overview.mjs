import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = 'http://127.0.0.1:4321';
const output = 'reference/fire-overview';
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const missing = [];
    page.on('response', response => { if (response.status() >= 400 && response.url().startsWith(base)) missing.push(response.url()); });
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    const section = page.locator('.doral-home-fire-protection');
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    assert.equal(await section.getByRole('heading', { name: 'Protipožarna lesna zaščita' }).count(), 1);
    assert.equal(await section.locator('img').evaluate(img => img.complete && img.naturalWidth > 0), true);
    const placement = await section.evaluate(el => ({ previous: el.previousElementSibling.dataset.id, next: el.nextElementSibling.dataset.id }));
    assert.deepEqual(placement, { previous: '126b69f', next: 'ba393eb' });
    await section.screenshot({ path: `${output}/home-section-${width}.png` });
    const offer = section.locator('a.industrium-button');
    assert.equal(await offer.getAttribute('target'), null);
    await offer.click();
    await page.waitForURL('**/barve-in-premazi-za-les/protipozarna-lesna-zascita/');
    await page.getByRole('heading', { name: 'Protipožarna lesna zaščita', exact: true, level: 1 }).waitFor();
    const archive = page.locator('.doral-fire-overview');
    assert.deepEqual(await archive.locator('img').evaluateAll(images => images.map(img => img.complete && img.naturalWidth > 0)), [true, true]);
    const targets = await archive.locator('h2 a').evaluateAll(links => links.map(a => ({ title: a.textContent, href: a.pathname })));
    assert.deepEqual(targets.map(target => target.title), ['Notranja zaščita', 'Zunanja zaščita']);
    for (const target of targets) {
      assert.ok(target.href.endsWith('/protipozarna-lesna-zascita/'));
      assert.equal((await page.request.get(base + target.href)).status(), 200);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await archive.screenshot({ path: `${output}/overview-${width}.png` });
    const awards = page.locator('.doral-certifications');
    await awards.scrollIntoViewIfNeeded();
    const boxes = await awards.locator('.doral-certification').evaluateAll(elements => elements.map(el => { const r = el.getBoundingClientRect(); return { width: r.width, y: r.y }; }));
    assert.equal(boxes.length, 5);
    assert.ok(boxes.every(box => box.width >= 110 && Math.abs(box.y - boxes[0].y) < 1));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('.doral-certifications-widget').screenshot({ path: `${output}/awards-${width}.png` });
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    const aerospace = page.locator('.doral-aerospace-image');
    await aerospace.scrollIntoViewIfNeeded();
    await aerospace.hover();
    await page.waitForTimeout(400);
    assert.equal(await aerospace.locator('img').evaluate(img => getComputedStyle(img).filter), 'brightness(0.5)');
    await aerospace.screenshot({ path: `${output}/aerospace-hover-${width}.png` });
    assert.deepEqual(missing, []);
    console.log(JSON.stringify({ width, targets, badgeWidths: boxes.map(box => box.width), hover: 'brightness(0.5)' }));
    await page.close();
  }
  const page = await browser.newPage();
  await page.goto(base + '/en/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Fire protection for wood', level: 1 }).waitFor();
  assert.equal(await page.locator('.doral-fire-overview h2 a').count(), 2);
  await page.close();
  console.log('Homepage offer, overview routes and links, enlarged badges, and Aerospace hover passed.');
} finally { await browser.close(); }
