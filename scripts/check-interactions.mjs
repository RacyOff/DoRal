import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
await fs.mkdir('reference/interactions', { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const [label, origin] of [['original', 'https://doral.si'], ['local', 'http://127.0.0.1:4321']]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    await page.goto(origin, { waitUntil: 'networkidle' });
    await page.locator('#custom-header .elementor-nav-menu--main > ul > li').filter({ hasText: 'Barve in premazi' }).locator(':scope > a').hover();
    await page.waitForTimeout(500);
    await page.locator('#custom-header .elementor-nav-menu--main > ul > li').filter({ hasText: 'Barve in premazi' }).locator(':scope > a').click();
    await page.waitForTimeout(500);
    const desktopMenus = await page.locator('#custom-header .elementor-nav-menu--main .sub-menu:visible').count();
    console.log(label, 'desktop submenu', desktopMenus);
    await page.locator('.dgwt-wcas-search-icon:visible').click();
    await page.locator('.dgwt-wcas-search-input:visible').fill('interthane');
    await page.waitForTimeout(2500);
    const search = await page.locator('.dgwt-wcas-suggestions-wrapp:visible').allTextContents();
    assert.ok(search.join('').includes('Interthane 990'), 'Search should return matching products');
    console.log(label, 'search', search);
    await page.screenshot({ path: `reference/interactions/${label}-search.png` });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin, { waitUntil: 'networkidle' });
    await page.locator('.elementor-menu-toggle:visible').click();
    await page.waitForTimeout(500);
    const mobileMenus = await page.locator('.elementor-nav-menu--dropdown.elementor-nav-menu__container:visible').count();
    assert.equal(mobileMenus, 1);
    console.log(label, 'mobile menu', mobileMenus);
    await page.screenshot({ path: `reference/interactions/${label}-mobile-menu.png` });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(origin + '/en/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('html').getAttribute('lang'), 'en-US');
    await page.locator('.dgwt-wcas-search-icon:visible').click();
    await page.locator('.dgwt-wcas-search-input:visible').fill('interthane');
    await page.waitForTimeout(2500);
    const englishSearch = await page.locator('.dgwt-wcas-suggestions-wrapp:visible').allTextContents();
    assert.ok(englishSearch.join('').includes('Interthane 990'));
    results.push({ desktopMenus, mobileMenus, search, englishSearch });
    await page.close();
  }
  assert.deepEqual(results[1], results[0], 'Local interactions must match the original');
  console.log('Menu and search checks passed in both languages.');
} finally { await browser.close(); }
