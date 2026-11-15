import { chromium } from 'playwright';
import { XMLParser } from 'fast-xml-parser';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const ORIGIN = 'https://doral.si';
const ROOT = process.cwd();
const outDir = path.join(ROOT, 'reference', 'original');
const dataDir = path.join(ROOT, 'src', 'data');
const assetRoot = path.join(ROOT, 'public', 'assets');
const docRoot = path.join(ROOT, 'public', 'documents');

const skip = [
  '/wp-admin', '/wp-login', '/cart', '/checkout', '/my-account',
  '/feed', '/comments', '?add-to-cart=', '/xmlrpc.php'
];
const viewports = [
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'desktop-1440', width: 1440, height: 1000 },
  { name: 'tablet-1024', width: 1024, height: 900 },
  { name: 'tablet-768', width: 768, height: 900 },
  { name: 'mobile-390', width: 390, height: 844 }
];

await fs.mkdir(outDir, { recursive: true });
await fs.mkdir(dataDir, { recursive: true });
await fs.mkdir(assetRoot, { recursive: true });
await fs.mkdir(docRoot, { recursive: true });

function normalizeUrl(url) {
  try {
    const u = new URL(url, ORIGIN);
    if (u.origin !== ORIGIN) return null;
    u.hash = '';
    for (const s of skip) if ((u.pathname + u.search).includes(s)) return null;
    if (/\.(jpe?g|png|webp|gif|svg|pdf|zip|css|js|woff2?|ttf|eot)$/i.test(u.pathname)) return null;
    u.search = '';
    let href = u.href;
    if (!href.endsWith('/')) href += '/';
    return href;
  } catch {
    return null;
  }
}

function localAssetPath(assetUrl, kind = 'asset') {
  const u = new URL(assetUrl);
  const cleanPath = decodeURIComponent(u.pathname).replace(/^\/+/, '');
  if (kind === 'document' || /\.pdf$/i.test(cleanPath)) return path.join(docRoot, cleanPath.replace(/^wp-content\/uploads\//, ''));
  return path.join(assetRoot, cleanPath);
}

function toLocalUrl(assetUrl) {
  const u = new URL(assetUrl, ORIGIN);
  const cleanPath = decodeURIComponent(u.pathname).replace(/^\/+/, '');
  if (/\.pdf$/i.test(cleanPath)) return '/documents/' + cleanPath.replace(/^wp-content\/uploads\//, '').split(path.sep).join('/');
  return '/assets/' + cleanPath.split(path.sep).join('/');
}

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return await res.text();
}

async function sitemapUrls() {
  const found = new Set([ORIGIN + '/']);
  const parser = new XMLParser({ ignoreAttributes: false });
  const queue = [ORIGIN + '/sitemap.xml', ORIGIN + '/wp-sitemap.xml'];
  const seen = new Set();
  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    try {
      const xml = await fetchText(url);
      const parsed = parser.parse(xml);
      const sitemapEntries = parsed.sitemapindex?.sitemap || [];
      const urlEntries = parsed.urlset?.url || [];
      for (const s of Array.isArray(sitemapEntries) ? sitemapEntries : [sitemapEntries]) {
        if (s?.loc && String(s.loc).startsWith(ORIGIN)) queue.push(s.loc);
      }
      for (const entry of Array.isArray(urlEntries) ? urlEntries : [urlEntries]) {
        const n = entry?.loc ? normalizeUrl(entry.loc) : null;
        if (n) found.add(n);
      }
    } catch {}
  }
  return found;
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const routes = await sitemapUrls();
const assets = new Set();
const docs = new Set();
const cssFiles = new Set();
const pages = [];

async function inspectPage(url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  const info = await page.evaluate(() => {
    const abs = (v) => {
      try { return new URL(v, location.href).href; } catch { return null; }
    };
    const links = [...document.querySelectorAll('a[href]')].map(a => ({
      href: abs(a.getAttribute('href')),
      text: (a.textContent || '').trim().replace(/\s+/g, ' '),
    }));
    const images = [...document.querySelectorAll('img, source')].flatMap(el => {
      const vals = [el.getAttribute('src'), el.getAttribute('data-src'), el.getAttribute('srcset'), el.getAttribute('data-srcset')].filter(Boolean);
      return vals.flatMap(v => String(v).split(',').map(part => part.trim().split(/\s+/)[0]));
    }).map(abs).filter(Boolean);
    const styles = [...document.querySelectorAll('link[rel="stylesheet"][href]')].map(el => abs(el.getAttribute('href'))).filter(Boolean);
    const bg = [];
    for (const el of document.querySelectorAll('*')) {
      const v = getComputedStyle(el).backgroundImage;
      const matches = [...v.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => abs(m[1])).filter(Boolean);
      bg.push(...matches);
    }
    const headings = [...document.querySelectorAll('h1,h2,h3')].map(h => ({
      tag: h.tagName.toLowerCase(),
      text: (h.textContent || '').trim().replace(/\s+/g, ' '),
    })).filter(h => h.text);
    const bodyClass = document.body.className;
    const title = document.title;
    const mainText = (document.querySelector('main') || document.body).innerText.trim().replace(/\n{3,}/g, '\n\n');
    const fonts = [...new Set([...document.querySelectorAll('body,h1,h2,h3,p,a,button')].map(el => getComputedStyle(el).fontFamily))];
    return { links, images, styles, bg, headings, bodyClass, title, mainText, fonts };
  });
  info.links.forEach(l => {
    const n = normalizeUrl(l.href);
    if (n) routes.add(n);
    if (l.href && /\.pdf$/i.test(new URL(l.href, ORIGIN).pathname)) docs.add(l.href);
  });
  [...info.images, ...info.bg].forEach(a => {
    if (a.startsWith(ORIGIN)) assets.add(a);
  });
  info.styles.forEach(s => {
    if (s.startsWith(ORIGIN)) cssFiles.add(s);
  });
  pages.push({ url, ...info });
}

let index = 0;
while (index < [...routes].length && index < 180) {
  const url = [...routes][index++];
  try {
    console.log(`crawl ${index}/${routes.size}: ${url}`);
    await inspectPage(url);
  } catch (err) {
    console.warn(`failed ${url}: ${err.message}`);
  }
}

const selected = [
  ORIGIN + '/',
  ORIGIN + '/kategorija-izdelka/barve-in-premazi-za-kovino/',
  ORIGIN + '/kategorija-izdelka/barve-in-premazi-za-kovino/konstrukcije/',
  ORIGIN + '/kategorija-izdelka/barve-in-premazi-za-les/',
  ORIGIN + '/brosure-in-letaki/',
  ORIGIN + '/reference/',
  ORIGIN + '/kontakt/',
  pages.find(p => p.url.includes('/izdelek/'))?.url,
].filter(Boolean);

for (const vp of viewports) {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  for (const url of selected) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      const slug = url.replace(ORIGIN, '').replace(/^\/|\/$/g, '').replace(/[\/?&=]+/g, '_') || 'home';
      await page.screenshot({ path: path.join(outDir, `${vp.name}__${slug}.png`), fullPage: true });
    } catch (err) {
      console.warn(`screenshot failed ${url}: ${err.message}`);
    }
  }
}

async function download(url, target) {
  try {
    await fs.mkdir(path.dirname(target), { recursive: true });
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(target, buf);
    return true;
  } catch (err) {
    console.warn(`asset failed ${url}: ${err.message}`);
    return false;
  }
}

const downloaded = [];
for (const url of [...assets, ...cssFiles]) {
  const ok = await download(url, localAssetPath(url));
  if (ok) downloaded.push(url);
}
for (const url of [...docs]) {
  const ok = await download(url, localAssetPath(url, 'document'));
  if (ok) downloaded.push(url);
}

await fs.writeFile(path.join(dataDir, 'crawl.json'), JSON.stringify({
  crawledAt: new Date().toISOString(),
  pages,
  routes: [...routes],
  assets: [...assets],
  cssFiles: [...cssFiles],
  documents: [...docs],
  downloaded,
}, null, 2));

await fs.writeFile(path.join(outDir, 'inventory.json'), JSON.stringify({
  pageCount: pages.length,
  routeCount: routes.size,
  assetCount: assets.size,
  cssCount: cssFiles.size,
  documentCount: docs.size,
  routes: [...routes],
}, null, 2));

await browser.close();
console.log(`done pages=${pages.length} routes=${routes.size} assets=${assets.size} docs=${docs.size}`);
