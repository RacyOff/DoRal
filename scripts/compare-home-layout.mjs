import { chromium } from 'playwright';

const targets = [
  ['original', 'https://doral.si/'],
  ['clone', 'http://127.0.0.1:4321/'],
];

const selectors = {
  header: '#custom-header',
  firstBand: '.elementor-9338 .elementor-element.e010d5f, .elementor-9338 .elementor-element.elementor-element-e010d5f',
  headingOne: '.elementor-9338 .industrium-heading-content',
  introText: '.elementor-9338 .elementor-widget-text-editor',
  special: '.elementor-9338 .elementor-element-9f0f5f3 .special-text',
  refTitle: '.elementor-9338 #reference .industrium-heading-content, #reference .elementor-heading-title',
};

function pickVisible(elements) {
  return elements.find((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

const browser = await chromium.launch({ headless: true });

for (const [label, url] of targets) {
  const page = await browser.newPage({ viewport: { width: 1499, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.evaluate(() => {
    document.querySelectorAll('#cookie-law-info-bar, .cky-consent-container').forEach((el) => el.remove());
  });

  const data = await page.evaluate((selectors) => {
    const read = (selector, all = false) => {
      const nodes = [...document.querySelectorAll(selector)];
      const el = all ? nodes : [nodes.find((node) => {
        const rect = node.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      })].filter(Boolean);
      return el.map((node) => {
        const rect = node.getBoundingClientRect();
        const cs = getComputedStyle(node);
        return {
          text: node.textContent.trim().replace(/\s+/g, ' ').slice(0, 80),
          x: Math.round(rect.x),
          y: Math.round(rect.y),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
          fontSize: cs.fontSize,
          lineHeight: cs.lineHeight,
          fontWeight: cs.fontWeight,
          margin: cs.margin,
          padding: cs.padding,
        };
      });
    };

    return {
      body: {
        width: document.documentElement.clientWidth,
      },
      sections: read('.elementor-9338 > .elementor-inner > .elementor-section-wrap > .elementor-section', true)
        .slice(0, 10)
        .map((section) => ({ x: section.x, y: section.y, w: section.w, h: section.h, padding: section.padding })),
      headings: read(selectors.headingOne, true).slice(0, 8),
      textBlocks: read(selectors.introText, true).slice(0, 8),
      special: read(selectors.special),
      refTitle: read(selectors.refTitle),
    };
  }, selectors);

  console.log(`\n${label}`);
  console.log(JSON.stringify(data, null, 2));
  await page.close();
}

await browser.close();
