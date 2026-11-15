import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = 'http://127.0.0.1:4321';
const output = 'reference/aviation';
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const missing = [];
    const obsoleteRequests = [];
    page.on('request', request => { if (/doral_intro_fin/.test(request.url())) obsoleteRequests.push(request.url()); });
    page.on('response', response => { if (response.status() >= 400 && response.url().startsWith(base)) missing.push(response.url()); });
    for (const [route, title] of [
      ['/kategorija-izdelka/barve-in-premazi-za-kovino/letalski-programi/', 'Letalski programi'],
      ['/en/product-category/paints-and-coatings-for-metal/aviation-programs/', 'Aviation programs'],
    ]) {
      assert.equal((await page.goto(base + route, { waitUntil: 'networkidle' })).status(), 200);
      await page.getByRole('heading', { name: title, exact: true }).waitFor({ state: 'visible' });
      assert.equal(await page.locator('.doral-aviation-product-grid article').count(), 6);
      assert.equal(await page.locator('.doral-aviation-partner-grid article').count(), 3);
      const sections = await page.evaluate(() => ({
        partners: document.querySelector('.doral-aviation-partners').getBoundingClientRect().bottom,
        products: document.querySelector('.doral-aviation-products').getBoundingClientRect().top,
        width: document.documentElement.scrollWidth,
      }));
      assert.ok(sections.partners <= sections.products);
      assert.ok(sections.width <= width, `${width}: horizontal overflow`);
      assert.equal(await page.locator('.elementor-location-header').count(), 1);
      assert.equal(await page.locator('.elementor-location-footer').count(), 1);
      assert.equal(await page.locator('.doral-aviation-menu-item a').evaluateAll(links => links.filter(link => !link.closest('.elementor-sticky__spacer')).length), 2);
      assert.ok((await page.locator('.doral-aviation-intro').innerText()).includes('Lorem ipsum'));
      const image = await page.request.get(base + '/media/FIA_SAAB.jpg');
      assert.equal(image.status(), 200);
      await page.screenshot({ path: `${output}/${route.startsWith('/en/') ? 'en' : 'sl'}-${width}.png` });
    }
    for (const route of ['/', '/en/']) {
      await page.goto(base + route, { waitUntil: 'domcontentloaded' });
      const refreshedHtml = await (await page.reload({ waitUntil: 'domcontentloaded' })).text();
      assert.ok(!(await page.content()).includes('doral_intro_fin'), 'Reloaded home must not contain the old video or its posters');
      assert.ok(refreshedHtml.includes('data-lazyload="/media/home-video-placeholder.svg"'), 'Initial background must use the neutral placeholder');
      const video = page.locator('rs-bgvideo');
      await video.waitFor();
      assert.equal(await video.getAttribute('data-vimeoid'), '830532022');
      assert.equal(await video.getAttribute('data-mp4'), null);
      const iframe = page.locator('rs-bgvideo iframe');
      await iframe.waitFor({ state: 'visible', timeout: 30000 });
      assert.ok((await iframe.getAttribute('src')).includes('h=3d8aab3f91'));
      assert.ok((await iframe.getAttribute('src')).includes('background=1'));
      const frame = await (await iframe.elementHandle()).contentFrame();
      await frame.waitForFunction(() => { const v = document.querySelector('video'); return v && !v.paused && v.currentTime > 0; }, null, { timeout: 30000 });
      const playback = frame ? await frame.evaluate(() => { const v = document.querySelector('video'); return v ? { paused: v.paused, currentTime: v.currentTime, readyState: v.readyState } : { error: document.body.innerText.slice(0, 300) }; }) : null;
      console.log(JSON.stringify({ width, route, src: await iframe.getAttribute('src'), playback }));
      assert.ok(playback.currentTime > 0 && !playback.paused, 'Background video must actually play');
      await page.screenshot({ path: `${output}/home-${route === '/' ? 'sl' : 'en'}-${width}.png` });
    }
    assert.deepEqual(missing, []);
    assert.deepEqual(obsoleteRequests, [], 'Old video and poster must never be requested');
    await page.close();
  }
  console.log('Aviation routes, menu links, responsive layout, and home background Vimeo passed.');
} finally { await browser.close(); }
