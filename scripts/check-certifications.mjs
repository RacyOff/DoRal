import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:4321';
const output = 'reference/certifications';
await fs.mkdir(output, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});

try {
  const routes = process.argv.includes('--quick') ? [['/', 'sl-SI']] : [['/', 'sl-SI'], ['/en/', 'en-GB'], ['/hr/', 'hr-HR']];
  for (const [route, locale] of routes) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, locale });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    const awards = page.locator('.doral-certifications');
    await awards.scrollIntoViewIfNeeded();
    const badges = awards.locator('.doral-certification');
    assert.equal(await badges.count(), 5);
    await page.waitForFunction(() => [...document.querySelectorAll('.doral-certification img')].every(image => image.complete && image.naturalWidth > 0));
    assert.deepEqual(await badges.locator('img').evaluateAll(images => images.map(image => image.getAttribute('src'))), [
      '/wp-content/uploads/2023/03/aaa_2122.png',
      '/wp-content/uploads/2023/03/aaa_2122.png',
      '/media/gold-aaa-2023.png',
      '/media/gold-aaa-2024.png',
      '/media/platinum-aaa-2025.png',
    ]);
    assert.ok((await badges.locator('img').evaluateAll(images => images.map(image => image.complete && image.naturalWidth > 0))).every(Boolean));
    const boxes = await badges.evaluateAll(elements => elements.map(element => {
      const box = element.getBoundingClientRect();
      return { width: box.width, height: box.height, y: box.y };
    }));
    assert.ok(boxes.every(box => Math.abs(box.width - boxes[0].width) < 1));
    assert.ok(boxes.every(box => Math.abs(box.height - boxes[0].height) < 1));
    assert.ok(boxes.every(box => Math.abs(box.y - boxes[0].y) < 1));
    if (route === '/hr/') {
      assert.equal(await awards.getAttribute('aria-label'), 'Certifikati bonitetne izvrsnosti');
      assert.match(await badges.nth(2).locator('img').getAttribute('alt'), /zlatna bonitetna izvrsnost 2023/i);
    }
    await awards.screenshot({ path: `${output}/${route === '/' ? 'sl' : route.slice(1, -1)}.png` });
    const imageBoxes = await badges.locator('img').evaluateAll(images => images.map(image => {
      const box = image.getBoundingClientRect();
      const style = getComputedStyle(image);
      return { width: box.width, height: box.height, top: style.top, left: style.left, objectFit: style.objectFit };
    }));
    console.log(JSON.stringify({ route, badges: boxes, images: imageBoxes }));
    await page.close();
  }
} finally {
  await browser.close();
}
