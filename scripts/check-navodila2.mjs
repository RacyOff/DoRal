import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:4321';
const output = path.join('reference', 'navodila2');
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });

try {
  for (const [route, label] of [['/', 'home-sl'], ['/en/', 'home-en']]) {
    for (const width of label === 'home-sl' ? [1440, 390] : [1440]) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 1000 }, deviceScaleFactor: 1 });
      const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
      assert.equal(response?.status(), 200);
      const hero = page.locator('body.home [id^="rev_slider_"][id$="_wrapper"]');
      await hero.waitFor({ state: 'visible' });
      const state = await hero.evaluate((element) => ({
        visibility: getComputedStyle(element).visibility,
        backgroundImage: getComputedStyle(element).backgroundImage,
        poster: element.querySelector('img.rev-slidebg')?.getAttribute('src'),
      }));
      assert.equal(state.visibility, 'visible');
      assert.ok(state.backgroundImage.includes('home-video-poster.jpg'));
      await hero.screenshot({ path: path.join(output, `${label}-hero-${width}.png`) });
      const anniversary = page.locator('[data-id="9f0f5f3"] .special-text-effect-stroke');
      const anniversaryStyle = await anniversary.evaluate((element) => ({
        fontFamily: getComputedStyle(element).fontFamily,
        strokeWidth: getComputedStyle(element).webkitTextStrokeWidth,
      }));
      assert.ok(anniversaryStyle.fontFamily.includes('Nunito Sans'));
      assert.equal(anniversaryStyle.strokeWidth, '2px');
      await page.close();
    }
  }

  for (const route of ['/kontakt/', '/en/contact/']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const response = await page.goto(base + route, { waitUntil: 'networkidle' });
    assert.equal(response?.status(), 200);
    const anniversary = page.locator('[data-id="5c39e32"] .special-text-effect-stroke');
    const anniversaryStyle = await anniversary.evaluate((element) => ({
      fontFamily: getComputedStyle(element).fontFamily,
      strokeWidth: getComputedStyle(element).webkitTextStrokeWidth,
    }));
    assert.ok(anniversaryStyle.fontFamily.includes('Nunito Sans'));
    assert.equal(anniversaryStyle.strokeWidth, '2px');
    await page.close();
  }

  const publicationRoutes = [
    ['/brosure-in-letaki/les/', 'brochures-sl'],
    ['/en/brochures-and-flyers/wood/', 'brochures-en'],
  ];
  for (const [route, label] of publicationRoutes) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const response = await page.goto(base + route, { waitUntil: 'networkidle' });
    assert.equal(response?.status(), 200);
    const grid = page.locator('.doral-publication-card-grid');
    assert.equal(await grid.locator('.doral-publication-card').count(), 7);
    const featured = page.locator('[data-publication-featured="adler-maintenance-manual"]');
    assert.equal(await featured.count(), 1);
    assert.equal(await featured.locator('.button-widget > .button-container > a.industrium-button').count(), 1);
    assert.equal(await featured.locator('a.doral-publication-card__button').count(), 0);
    const featuredButtonParity = await page.evaluate(() => {
      const reference = document.querySelector('.elementor-element-b760255 a.industrium-button');
      const featuredButton = document.querySelector('[data-publication-featured="adler-maintenance-manual"] .button-widget a.industrium-button');
      if (!reference || !featuredButton) return null;
      const referenceStyle = getComputedStyle(reference);
      const featuredStyle = getComputedStyle(featuredButton);
      return {
        referenceFontSize: referenceStyle.fontSize,
        featuredFontSize: featuredStyle.fontSize,
        referenceFontWeight: referenceStyle.fontWeight,
        featuredFontWeight: featuredStyle.fontWeight,
        referenceBorderBottomWidth: referenceStyle.borderBottomWidth,
        featuredBorderBottomWidth: featuredStyle.borderBottomWidth,
      };
    });
    assert.ok(featuredButtonParity);
    assert.equal(featuredButtonParity.featuredFontSize, featuredButtonParity.referenceFontSize);
    assert.equal(featuredButtonParity.featuredFontWeight, featuredButtonParity.referenceFontWeight);
    assert.equal(featuredButtonParity.featuredBorderBottomWidth, featuredButtonParity.referenceBorderBottomWidth);
    const featuredAlignment = await page.evaluate(() => {
      const reference = document.querySelector('.elementor-element-5f2aaa1 .elementor-widget-image img').getBoundingClientRect();
      const featuredCard = document.querySelector('[data-publication-featured="adler-maintenance-manual"]');
      const featuredFrame = featuredCard.querySelector('.doral-publication-card__image');
      const featuredImage = featuredFrame.querySelector('img');
      const featuredCover = featuredImage.getBoundingClientRect();
      return {
        difference: Math.abs(reference.bottom - featuredCover.bottom),
        referenceBottom: reference.bottom,
        featuredBottom: featuredCover.bottom,
        frameBottom: featuredFrame.getBoundingClientRect().bottom,
        titleTop: featuredCard.querySelector('h3').getBoundingClientRect().top,
        alignItems: getComputedStyle(featuredFrame).alignItems,
        display: getComputedStyle(featuredFrame).display,
        flexDirection: getComputedStyle(featuredFrame).flexDirection,
        imageMargins: `${getComputedStyle(featuredImage).marginTop}/${getComputedStyle(featuredImage).marginBottom}`,
        imagePosition: `${getComputedStyle(featuredImage).position}/${getComputedStyle(featuredImage).top}`,
      };
    });
    assert.ok(featuredAlignment.difference <= 4, `featured brochure alignment ${JSON.stringify(featuredAlignment)}`);
    const alignment = await page.evaluate(() => {
      const reference = document.querySelector('.elementor-element-74a6b97 > .elementor-container').getBoundingClientRect();
      const additions = document.querySelector('.doral-publication-card-grid').getBoundingClientRect();
      return { difference: Math.abs(reference.left - additions.left), referenceLeft: reference.left, additionsLeft: additions.left };
    });
    assert.ok(alignment.difference <= 1, `publication grid alignment differs by ${alignment.difference}px (${alignment.referenceLeft}px vs ${alignment.additionsLeft}px)`);
    const coverLayout = await grid.locator('.doral-publication-card').first().evaluate((card) => {
      const frame = card.querySelector('.doral-publication-card__image').getBoundingClientRect();
      const image = card.querySelector('.doral-publication-card__image img');
      const imageRect = image.getBoundingClientRect();
      return {
        widthRatio: imageRect.width / frame.width,
        heightRatio: imageRect.height / frame.height,
        backgroundColor: getComputedStyle(card.querySelector('.doral-publication-card__image')).backgroundColor,
        filter: getComputedStyle(image).filter,
      };
    });
    assert.ok(coverLayout.widthRatio <= .71);
    assert.ok(coverLayout.heightRatio <= .83);
    assert.equal(coverLayout.backgroundColor, 'rgb(255, 255, 255)');
    assert.ok(coverLayout.filter.includes('drop-shadow'));
    const hrefs = await page.locator('[data-publication-collection="adler-general-publications"] a.doral-publication-card__button, [data-publication-featured="adler-maintenance-manual"] .button-widget a.industrium-button').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    assert.equal(hrefs.length, 8);
    assert.equal(new Set(hrefs).size, 8);
    for (const href of hrefs) {
      const pdf = await page.request.get(base + href);
      assert.equal(pdf.status(), 200);
      assert.ok((await pdf.body()).subarray(0, 5).equals(Buffer.from('%PDF-')));
    }
    await grid.screenshot({ path: path.join(output, `${label}-1440.png`) });
    await page.locator('section[data-id="3a0ce60"]').screenshot({ path: path.join(output, `${label}-section-1440.png`) });
    await page.close();
  }

  const products = [
    ['/izdelek/norflam-w212/', 'w212-sl'],
    ['/en/product/norflam-w212/', 'w212-en'],
    ['/izdelek/adler-pyrolan/', 'pyrolan-sl'],
    ['/en/product/adler-pyrolan/', 'pyrolan-en'],
  ];
  for (const [route, label] of products) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const response = await page.goto(base + route, { waitUntil: 'networkidle' });
    assert.equal(response?.status(), 200);
    assert.equal(await page.locator('.doral-norflam-details article').count(), 3);
    assert.equal(await page.locator('.doral-norflam-note').count(), 1);
    await page.screenshot({ path: path.join(output, `${label}-1440.png`), fullPage: true });
    await page.close();
  }

  for (const [route, label] of [['/brosure-in-letaki/les/', 'brochures-sl'], ['/izdelek/norflam-w212/', 'w212-sl'], ['/izdelek/adler-pyrolan/', 'pyrolan-sl']]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const response = await page.goto(base + route, { waitUntil: 'networkidle' });
    assert.equal(response?.status(), 200);
    if (label === 'brochures-sl') {
      const cards = page.locator('.doral-publication-card');
      assert.equal(await cards.count(), 8);
      await cards.first().screenshot({ path: path.join(output, `${label}-first-card-390.png`) });
      await cards.last().screenshot({ path: path.join(output, `${label}-last-card-390.png`) });
    }
    await page.screenshot({ path: path.join(output, `${label}-390.png`), fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
}

console.log('navodila2 visual and link checks passed');
