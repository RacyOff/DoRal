import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:4321';

async function indexFiles(root) {
  const entries = await fs.readdir(root, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const target = path.join(root, entry.name);
    return entry.isDirectory() ? indexFiles(target) : entry.name === 'index.html' ? [target] : [];
  }));
  return nested.flat();
}

const enRoot = path.join(process.cwd(), 'dist', 'en');
const hrRoot = path.join(process.cwd(), 'dist', 'hr');
const relativeRoutes = (files, root) => files.map((file) => path.relative(root, file).replaceAll('\\', '/')).sort();
const enRoutes = relativeRoutes(await indexFiles(enRoot), enRoot);
const hrRoutes = relativeRoutes(await indexFiles(hrRoot), hrRoot);
assert.deepEqual(hrRoutes, enRoutes, 'Croatian and English route trees must match');

const home = await fs.readFile(path.join(hrRoot, 'index.html'), 'utf8');
const references = await fs.readFile(path.join(hrRoot, 'references', 'index.html'), 'utf8');
assert.doesNotMatch(home, /href="\/(?:#premazi|brosure-in-letaki\/|reference\/)"/);
assert.match(home, /src="\/category-navigation\.js"/);
assert.match(references, /<section id="drvo"/);
assert.match(references, /<section id="metal"/);
assert.match(references, /href="\/hr\/references\/#drvo"/);
assert.match(references, /href="\/hr\/references\/#metal"/);
assert.equal((references.match(/data-elementor-type="loop-item"/g) ?? []).length, 17);

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});

try {
  for (const width of [1700, 1024, 780, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    await page.goto(`${base}/hr/`, { waitUntil: 'domcontentloaded' });
    await page.addStyleTag({ content: '#moove_gdpr_cookie_info_bar{display:none!important}' });
    const anniversary = page.locator('.elementor-element-9f0f5f3 .special-text');
    await anniversary.scrollIntoViewIfNeeded();
    const box = await anniversary.boundingBox();
    assert.ok(box && box.x >= -1 && box.x + box.width <= width + 1, `${width}px anniversary overflow: ${JSON.stringify(box)}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width}px page has horizontal overflow`);

    if (width <= 991) {
      await page.locator('.elementor-menu-toggle:visible').click();
      const menu = page.locator('nav.elementor-nav-menu--dropdown:visible');
      const root = menu.locator(':scope > ul > li.menu-item-has-children > a[href="#"]').first();
      await root.click();
      assert.equal(await root.getAttribute('aria-expanded'), 'true');
      const wood = menu.locator('a[href="/hr/product-category/paints-and-coatings-for-wood/"]').first();
      await wood.click();
      assert.equal(await wood.getAttribute('aria-expanded'), 'true');
      assert.ok(await menu.locator('a[href="/hr/product-category/paints-and-coatings-for-wood/internal-coatings/"]:visible').count());
    }
    await page.close();
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto(`${base}/hr/references/`, { waitUntil: 'domcontentloaded' });
  assert.ok(await page.locator('section#drvo [data-elementor-type="loop-item"]').count());
  assert.ok(await page.locator('section#metal [data-elementor-type="loop-item"]').count());
  assert.equal(await page.locator('.doral-reference-groups [data-elementor-type="loop-item"]').count(), 17);
  await page.close();
} finally {
  await browser.close();
}

console.log(`Croatian parity passed: ${hrRoutes.length} routes, 17 split references, responsive menu, and anniversary at four viewport widths.`);
