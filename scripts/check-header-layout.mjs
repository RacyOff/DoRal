import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const outDir = path.join(root, 'reference', 'clone');
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});
const page = await browser.newPage({ viewport: { width: 1890, height: 420 } });

for (const route of ['/hr/', '/', '/en/']) {
  await page.goto(`http://127.0.0.1:4321${route}`, { waitUntil: 'networkidle' });
  await page.screenshot({
    path: path.join(outDir, `header-${route === '/' ? 'sl' : route.startsWith('/hr/') ? 'hr' : 'en'}-fixed.png`),
    fullPage: false,
  });

  const data = await page.evaluate(() => {
    const box = (selector) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        w: Math.round(rect.width),
        h: Math.round(rect.height),
      };
    };
    const topItems = [...document.querySelectorAll('.top_header .elementor-icon-list-item')].map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        text: el.textContent.trim().replace(/\s+/g, ' '),
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        h: Math.round(rect.height),
      };
    });
    const navItems = [...document.querySelectorAll('#custom-header .elementor-nav-menu--main .elementor-nav-menu > li')]
      .filter((el) => getComputedStyle(el).display !== 'none')
      .map((el) => el.textContent.trim().replace(/\s+/g, ' '));
    return {
      top: box('.top_header'),
      header: box('#custom-header'),
      logo: box('#custom-header .elementor-widget-theme-site-logo img'),
      nav: box('#custom-header .elementor-element-75dc2c5'),
      search: box('#custom-header .elementor-element-1a0ccf1'),
      topItems,
      navItems,
      externalDoralLinks: [...document.querySelectorAll('a[href*="doral.si"]')].length,
    };
  });

  console.log(route, JSON.stringify(data, null, 2));
}

await browser.close();
