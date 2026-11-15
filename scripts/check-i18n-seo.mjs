import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:4321';
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});

try {
  for (const [locale, expectedPath] of [['sl-SI', '/'], ['hr-HR', '/hr/'], ['en-GB', '/en/']]) {
    const context = await browser.newContext({ locale });
    const page = await context.newPage();
    await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === expectedPath);
    assert.equal(new URL(page.url()).pathname, expectedPath);
    await context.close();
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/hr/`, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('html').getAttribute('lang'), 'hr-HR');
  assert.match(await page.title(), /Početna/);
  assert.ok(await page.getByText('Boje i premazi', { exact: true }).count());
  assert.ok(await page.getByText('Brošure i letci', { exact: true }).count());
  assert.equal(await page.locator('.doral-language-switcher a').count(), 3);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://doral.si/hr/');
  for (const language of ['sl', 'en', 'hr', 'x-default']) {
    assert.equal(await page.locator(`link[rel="alternate"][hreflang="${language}"]`).count(), 1);
  }

  await page.goto(`${origin}/hr/contact/`, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('html').getAttribute('lang'), 'hr-HR');
  assert.ok(await page.getByText('Tu smo za vas.', { exact: true }).count());
  assert.ok(await page.getByText('TELEFON', { exact: true }).count());
  await page.close();

  const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
  const paths = [...sitemap.matchAll(/<loc>https:\/\/doral\.si([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.ok(paths.length > 580, `Expected a complete sitemap, found ${paths.length} URLs`);
  const failures = [];
  let cursor = 0;
  await Promise.all(Array.from({ length: 24 }, async () => {
    while (cursor < paths.length) {
      const path = paths[cursor++];
      const response = await fetch(origin + path);
      if (!response.ok) failures.push(`${response.status} ${path}`);
    }
  }));
  assert.deepEqual(failures, []);
  console.log(`International routing, Croatian content, SEO tags and ${paths.length} sitemap URLs passed.`);
} finally {
  await browser.close();
}
