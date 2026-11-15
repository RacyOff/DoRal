import fs from 'node:fs/promises';
import path from 'node:path';
const manifest = JSON.parse(await fs.readFile('src/data/mirror-manifest.json', 'utf8'));
const decode = text => text.replace(/<[^>]*>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n,16))).replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&nbsp;', ' ').trim();
const products = [];
for (const page of manifest.pages) {
  if (!/^\/(?:izdelek\/|en\/product\/)/.test(page.route)) continue;
  const html = await fs.readFile(path.join('src/data/mirrored', page.file), 'utf8');
  const heading = html.match(/<h1\b[^>]*class=["'][^"']*product_title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  if (!heading) continue;
  products.push({ post_id: Number(html.match(/\bpostid-(\d+)/)?.[1] ?? products.length + 1), value: decode(heading), url: page.route, type: 'product', lang: page.route.startsWith('/en/') ? 'en' : 'sl' });
}
const customProducts = [
  { post_id: 900001, value: 'NORFLAM® W310 (NT Deco)', url: '/izdelek/norflam-w310-nt-deco/', type: 'product', lang: 'sl' },
  { post_id: 900002, value: 'NORFLAM® W310 (NT Deco)', url: '/en/product/norflam-w310-nt-deco/', type: 'product', lang: 'en' },
  { post_id: 900003, value: 'NORFLAM® W313', url: '/izdelek/norflam-w313/', type: 'product', lang: 'sl' },
  { post_id: 900004, value: 'NORFLAM® W313', url: '/en/product/norflam-w313/', type: 'product', lang: 'en' },
  { post_id: 900005, value: 'NORFLAM® W212', url: '/izdelek/norflam-w212/', type: 'product', lang: 'sl' },
  { post_id: 900006, value: 'NORFLAM® W212', url: '/en/product/norflam-w212/', type: 'product', lang: 'en' },
  { post_id: 900007, value: 'ADLER Pyrolan', url: '/izdelek/adler-pyrolan/', type: 'product', lang: 'sl' },
  { post_id: 900008, value: 'ADLER Pyrolan', url: '/en/product/adler-pyrolan/', type: 'product', lang: 'en' },
];
for (const product of customProducts) if (!products.some(existing => existing.url === product.url)) products.push(product);
await fs.writeFile('public/search-index.json', JSON.stringify(products));
console.log(`Indexed ${products.length} products for local search.`);
