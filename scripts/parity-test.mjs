import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';

// Compare production output with the live original, without resizing screenshots.
const root = process.cwd(), out = path.join(root, 'reference/parity');
await fs.mkdir(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const target = path.resolve(root, 'dist', '.' + pathname, pathname.endsWith('/') ? 'index.html' : '');
  if (!target.startsWith(path.join(root, 'dist') + path.sep)) { res.writeHead(403).end(); return; }
  try { const buffer = await fs.readFile(target); res.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream' }).end(buffer); }
  catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const routes = ['/', '/kategorija-izdelka/barve-in-premazi-za-kovino/', '/kategorija-izdelka/barve-in-premazi-za-kovino/konstrukcije/', '/kategorija-izdelka/barve-in-premazi-za-les/', '/brosure-in-letaki/', '/reference/', '/kontakt/', '/izdelek/upe-zusatzlack-58400-0-0000/', '/en/', '/en/contact/'];
const hasFailure = r => r.local.missing.some(m => !r.original.missing.some(o => o.url === m.url && o.status === m.status)) || r.local.errors.some(e => !r.original.errors.includes(e)) || !r.layoutMatches;
const failedOnly = process.argv.includes('--failed-only');
const report = failedOnly ? JSON.parse(await fs.readFile(path.join(out, 'report.json'), 'utf8')) : [];
const retryPairs = new Set(report.filter(hasFailure).map(r => `${r.width}:${r.route}`));
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [1440, 1024, 390]) for (const route of routes) {
    if (failedOnly && !retryPairs.has(`${width}:${route}`)) continue;
    const slug = route.replace(/^\/|\/$/g, '').replaceAll('/', '_') || 'home', captures = [];
    for (const [label, origin] of [['original', 'https://doral.si'], ['local', base]]) {
      const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
      const missing = [], errors = [];
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(origin)) missing.push({ url: new URL(r.url()).pathname, status: r.status() }); });
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(origin + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      await page.evaluate(() => document.fonts.ready);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 700) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(80); }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
      await page.waitForTimeout(1300);
      const layout = await page.evaluate(() => ({ lang: document.documentElement.lang, width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, headings: [...document.querySelectorAll('h1,h2,h3')].filter(el=>el.getBoundingClientRect().width>0).map(el=>({ text: el.textContent.trim().replace(/\s+/g, ' '), font: getComputedStyle(el).fontSize, width: Math.round(el.getBoundingClientRect().width), height: Math.round(el.getBoundingClientRect().height) })) }));
      const filename = `${width}-${slug}-${label}.png`;
      const buffer = await page.screenshot({ path: path.join(out, filename), fullPage: true, animations: 'disabled' });
      captures.push({ layout, missing, errors, filename, buffer });
      await page.close();
    }
    const [original, local] = captures;
    const a = await sharp(original.buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const b = await sharp(local.buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let diffPercent = null;
    if (a.info.width === b.info.width && a.info.height === b.info.height) {
      let changed = 0;
      for (let i=0; i<a.data.length; i+=4) if (Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>60) changed++;
      diffPercent = Number((changed/(a.info.width*a.info.height)*100).toFixed(3));
    }
    const result = { width, route, diffPercent, layoutMatches: JSON.stringify(original.layout) === JSON.stringify(local.layout), original: { ...original, buffer: undefined }, local: { ...local, buffer: undefined } };
    const previous = report.findIndex(r => r.width === width && r.route === route);
    if (previous >= 0) report[previous] = result;
    else report.push(result);
    await fs.writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ width, route, diffPercent, layoutMatches: result.layoutMatches, originalHeight: original.layout.height, localHeight: local.layout.height, missing: local.missing, errors: local.errors }));
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
if (report.some(hasFailure)) process.exitCode = 1;
