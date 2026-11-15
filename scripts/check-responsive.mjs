import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base = 'http://127.0.0.1:4321';
const out = 'reference/responsive';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
async function fits(page, label) {
  const sizes = await page.evaluate(() => ({ width: innerWidth, content: document.documentElement.scrollWidth }));
  assert.ok(sizes.content <= sizes.width + 1, `${label}: content ${sizes.content}px exceeds viewport ${sizes.width}px`);
}
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const width of [320, 390, 575, 600, 768, 991, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base, { waitUntil: 'networkidle' });
    await fits(page, `${width}px home`);
    const toggle = page.locator('.elementor-menu-toggle:visible');
    if (await toggle.count()) {
      await toggle.click();
      const menu = page.locator('.elementor-nav-menu--dropdown.elementor-nav-menu__container:visible');
      await menu.locator(':scope > ul > li > a[href="#"]').click();
      await page.waitForTimeout(350);
      await menu.locator('a[href="/kategorija-izdelka/barve-in-premazi-za-les/"]').click();
      await page.waitForTimeout(350);
      await menu.locator('a[href="/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/"]').click();
      await page.waitForTimeout(350);
      assert.equal(await menu.locator('.doral-fire-protection-menu-item a:visible').count(), 1);
      await page.setViewportSize({ width, height: 480 });
      await page.waitForTimeout(350);
      const box = await menu.boundingBox();
      assert.ok(box.x >= -1 && box.x + box.width <= width + 1);
      assert.ok(box.y + box.height <= 481, `${width}px menu must fit a short window`);
      const contact = menu.locator('a[href="/kontakt/"]');
      await contact.scrollIntoViewIfNeeded();
      const contactBox = await contact.boundingBox();
      assert.ok(contactBox.y >= 0 && contactBox.y + contactBox.height <= 481);
      const cookieBox = await page.locator('#moove_gdpr_cookie_info_bar').boundingBox();
      if (cookieBox?.height) assert.ok(contactBox.y + contactBox.height <= cookieBox.y + 1, 'Cookie notice must not cover menu links');
      if (width === 390) await page.screenshot({ path: `${out}/mobile-menu.png` });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.elementor-nav-menu--dropdown.elementor-nav-menu__container:visible').count(), 0, 'Resizing to desktop must hide mobile menu');
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.elementor-menu-toggle.elementor-active:visible').count(), 0, 'Mobile menu must stay closed when returning to a narrow window');
      assert.equal(await page.locator('.elementor-nav-menu--dropdown.elementor-nav-menu__container:visible').count(), 0);
    }
    if ([320,390,768,1024,1440].includes(width)) {
      const mobileTrigger = page.locator('.dgwt-wcas-enable-mobile-form:visible');
      if (await mobileTrigger.count()) await mobileTrigger.click();
      else await page.locator('.dgwt-wcas-search-icon:visible').click();
      await page.locator('.dgwt-wcas-search-input:visible').fill('interthane');
      const hit = page.locator('.dgwt-wcas-suggestions-wrapp:visible a').filter({ hasText: /^Interthane 990$/ });
      await hit.waitFor({ state: 'visible', timeout: 8000 });
      await fits(page, `${width}px search`);
      if (width === 390) await page.screenshot({ path: `${out}/mobile-search.png` });
      await hit.click();
      await page.waitForURL(base + '/izdelek/interthane-990/');
      await page.waitForLoadState('networkidle');
    } else await page.goto(base + '/izdelek/interthane-990/', {waitUntil:'networkidle'});
    await fits(page, `${width}px product`);
    results.push({width,home:true,product:true,menu:true,search:[320,390,768,1024,1440].includes(width)});
    console.log(`Passed home, product and navigation at ${width}px`);
  }
  for (const width of [390,768]) {
    await page.setViewportSize({width,height:900});
    for (const route of ['/kontakt/','/brosure-in-letaki/','/reference/','/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/','/en/']) {
      await page.goto(base + route,{waitUntil:'networkidle'});
      await fits(page, `${width}px ${route}`);
      if (width===390 && route==='/kontakt/') {
        await page.locator('.doral-hitri-kontakti').scrollIntoViewIfNeeded();
        await page.addStyleTag({content:'#moove_gdpr_cookie_info_bar{display:none!important}'});
        await page.locator('.doral-hitri-kontakti').screenshot({path:`${out}/mobile-contacts.png`});
      }
    }
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(base,{waitUntil:'networkidle'});
  await page.addStyleTag({content:'#moove_gdpr_cookie_info_bar{display:none!important}'});
  await page.screenshot({path:`${out}/mobile-home.png`});
  await fs.writeFile(`${out}/checks.json`,JSON.stringify(results,null,2));
  console.log('Responsive checks passed.');
} finally { await browser.close(); }
