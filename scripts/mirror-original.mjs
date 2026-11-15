import { XMLParser } from 'fast-xml-parser';
import fs from 'node:fs/promises';
import path from 'node:path';

const ORIGIN = 'https://doral.si';
const ROOT = process.cwd();
const englishOnly = process.argv.includes('--english-only');
const linkedOnly = process.argv.includes('--linked-only');
const incremental = englishOnly || linkedOnly;
const useCache = process.argv.includes('--use-cache');
const publicDir = path.join(ROOT, 'public');
const mirrorDir = path.join(ROOT, 'src', 'data', 'mirrored');
const dataDir = path.join(ROOT, 'src', 'data');
const sitemaps = [
  'page-sitemap.xml',
  'product-sitemap.xml',
  'industrium_portfolio-sitemap.xml',
  'product_cat-sitemap.xml',
  'industrium_portfolio_category-sitemap.xml',
];
const ignorePaths = ['/cart/', '/checkout/', '/account/', '/my-account/'];
const parser = new XMLParser({ ignoreAttributes: false });
const seenAssets = new Set();
const failedAssets = [];

await fs.mkdir(mirrorDir, { recursive: true });
await fs.mkdir(dataDir, { recursive: true });

function routeFromUrl(url) {
  const u = new URL(url);
  let p = u.pathname;
  if (!p.endsWith('/')) p += '/';
  return p;
}

function fileNameForRoute(route) {
  return (route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/[\/]+/g, '__')) + '.html';
}

function localPublicPath(assetUrl) {
  const u = new URL(assetUrl, ORIGIN);
  return path.join(publicDir, decodeURIComponent(u.pathname));
}

function publicAssetUrl(assetUrl) {
  const u = new URL(assetUrl, ORIGIN);
  return u.pathname;
}

function assetCandidates(text) {
  const urls = new Set();
  const patterns = [
    /https?:\/\/doral\.si\/[^"'()\s<>\\]+/g,
    /\/\/doral\.si\/[^"'()\s<>\\]+/g,
    /(["'(])((?:\/wp-content|\/wp-includes)\/[^"'()\s<>\\]+)\1/g,
  ];
  for (const pat of patterns) {
    let m;
    while ((m = pat.exec(text))) {
      let raw = m[2] || m[0];
      if (raw.startsWith('//')) raw = 'https:' + raw;
      if (raw.startsWith('/')) raw = ORIGIN + raw;
      try {
        const u = new URL(raw);
        u.hash = '';
        const clean = u.href.replace(/&amp;/g, '&');
        if (/\.(css|js|mjs|jpe?g|png|webp|gif|svg|ico|woff2?|ttf|eot|mp4|webm|pdf)(\?|$)/i.test(clean)) {
          urls.add(clean);
        }
      } catch {}
    }
  }
  return [...urls];
}

function rewriteHtml(html) {
  return html
    .replace(/(href|action)=(["'])https?:\/\/doral\.si\/?\2/gi, '$1=$2/$2')
    .replace(/https?:\/\/doral\.si(?=\/)/g, '')
    .replace(/\/\/doral\.si(?=\/)/g, '')
    .replace(/<link rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<meta property=["']og:url["'][^>]*>/gi, '')
    .replace(/<form([^>]*)action=["'][^"']*["']/gi, '<form$1action="#"')
    .replace(/<script[^>]+src=["'][^"']*recaptcha[^"']*["'][^>]*><\/script>/gi, '')
    .replace(/<script[^>]+src=["'][^"']*google[^"']*["'][^>]*><\/script>/gi, '');
}

function rewriteCss(css) {
  return css
    .replace(/https?:\/\/doral\.si(?=\/)/g, '')
    .replace(/\/\/doral\.si(?=\/)/g, '');
}

async function fetchBuffer(url) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function downloadAsset(url) {
  if (seenAssets.has(url)) return;
  seenAssets.add(url);
  try {
    const target = localPublicPath(url);
    if (incremental) {
      try { await fs.access(target); return; } catch {}
    }
    await fs.mkdir(path.dirname(target), { recursive: true });
    let buf = await fetchBuffer(url);
    if (/\.css(\?|$)/i.test(url)) {
      const css = rewriteCss(buf.toString('utf8'));
      buf = Buffer.from(css);
      for (const nested of assetCandidates(css)) await downloadAsset(nested);
    }
    await fs.writeFile(target, buf);
  } catch (err) {
    failedAssets.push({ url, error: err.message });
  }
}

async function sitemapRoutes() {
  const routes = new Set([ORIGIN + '/']);
  for (const sm of sitemaps) {
    const xml = await (await fetch(`${ORIGIN}/${sm}`)).text();
    const parsed = parser.parse(xml);
    const entries = [].concat(parsed.urlset?.url || []);
    for (const e of entries) {
      if (!e?.loc || !String(e.loc).startsWith(ORIGIN)) continue;
      const route = routeFromUrl(e.loc);
      if (ignorePaths.includes(route)) continue;
      if (englishOnly && !route.startsWith('/en/')) continue;
      routes.add(ORIGIN + route);
    }
  }
  if (englishOnly) routes.delete(ORIGIN + '/');
  if (englishOnly) routes.add(ORIGIN + '/en/');
  return [...routes].sort();
}

async function missingLinkedRoutes() {
  const manifest = JSON.parse(await fs.readFile(path.join(dataDir, 'mirror-manifest.json'), 'utf8'));
  const known = new Set(manifest.pages.map(page => page.route));
  const missing = new Set();
  for (const page of manifest.pages) {
    const source = await fs.readFile(path.join(mirrorDir, page.file), 'utf8');
    for (const match of source.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      let url;
      try { url = new URL(match[1], ORIGIN); } catch { continue; }
      if (url.origin !== ORIGIN || url.search) continue;
      if (!/^\/(?:kategorija-izdelka\/|shop\/page\/|industrium_portfolio_category\/[^/]+\/page\/)/.test(url.pathname)) continue;
      const route = routeFromUrl(url.href);
      if (!known.has(route)) missing.add(ORIGIN + route);
    }
  }
  return [...missing];
}

const urls = linkedOnly ? await missingLinkedRoutes() : await sitemapRoutes();
const queued = new Set(urls);
const previous = incremental ? JSON.parse(await fs.readFile(path.join(dataDir, 'mirror-manifest.json'), 'utf8')) : null;
const pages = englishOnly ? previous.pages.filter((page) => !page.route.startsWith('/en/')) : previous?.pages ?? [];
for (let i = 0; i < urls.length; i++) {
  const url = urls[i];
  try {
    console.log(`page ${i + 1}/${urls.length} ${url}`);
    const cached = path.join(mirrorDir, fileNameForRoute(routeFromUrl(url)));
    let source;
    if (incremental && useCache) { try { source = await fs.readFile(cached, 'utf8'); } catch {} }
    if (!source) {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) throw new Error(`${res.status}`);
      source = await res.text();
    }
    if (routeFromUrl(url).startsWith('/en/')) {
      for (const match of source.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
        let linked;
        try { linked = new URL(match[1].replaceAll('&amp;', '&'), url); } catch { continue; }
        if (linked.origin !== ORIGIN || !linked.pathname.startsWith('/en/') || linked.search) continue;
        if (/\/(?:feed|wp-json|cart|checkout|my-account|account)(?:\/|$)/.test(linked.pathname)) continue;
        if (/\.[a-z0-9]+$/i.test(linked.pathname)) continue;
        const next = ORIGIN + routeFromUrl(linked.href);
        if (!queued.has(next)) { queued.add(next); urls.push(next); }
      }
    }
    for (const asset of assetCandidates(source)) await downloadAsset(asset);
    const html = rewriteHtml(source);
    const route = routeFromUrl(url);
    const file = fileNameForRoute(route);
    await fs.writeFile(path.join(mirrorDir, file), html);
    pages.push({ url, route, file, title: (html.match(/<title>(.*?)<\/title>/i)?.[1] || '').trim() });
  } catch (err) {
    console.warn(`failed page ${url}: ${err.message}`);
  }
}

await fs.writeFile(path.join(dataDir, 'mirror-manifest.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  origin: ORIGIN,
  discoveredRoutes: previous ? (englishOnly ? previous.pages.filter((page) => !page.route.startsWith('/en/')).length : previous.pages.length) + urls.length : urls.length,
  reproducedRoutes: pages.length,
  pages,
  assetCount: (previous?.assetCount ?? 0) + seenAssets.size,
  failedAssets: [...new Map([...(previous?.failedAssets ?? []), ...failedAssets].map(asset => [asset.url, asset])).values()],
}, null, 2));

console.log(`mirrored pages=${pages.length}/${urls.length} assets=${seenAssets.size} failedAssets=${failedAssets.length}`);
