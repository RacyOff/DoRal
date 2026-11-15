import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const dir = path.join(root, 'src/data/mirrored');
for (const file of await fs.readdir(dir)) {
  if (!file.endsWith('.html')) continue;
  const target = path.join(dir, file);
  const html = await fs.readFile(target, 'utf8');
  await fs.writeFile(target, html.replace(/<link\b[^>]*href=["']\/clone-header-fix\.css["'][^>]*>\s*/gi, ''));
}

// Preserve the English site's own header, translations, and Elementor styles.
const response = await fetch('https://doral.si/en/');
if (!response.ok) throw new Error(`English page: ${response.status}`);
const source = await response.text();
const seen = new Set();
async function asset(url) {
  if (seen.has(url.href)) return;
  seen.add(url.href);
  const target = path.join(root, 'public', decodeURIComponent(url.pathname));
  try { await fs.access(target); return; } catch {}
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Asset ${res.status}: ${url}`);
  let buffer = Buffer.from(await res.arrayBuffer());
  if (url.pathname.endsWith('.css')) {
    const css = buffer.toString('utf8').replace(/https?:\/\/doral\.si(?=\/)/g, '');
    for (const match of css.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
      if (match[1].startsWith('data:')) continue;
      const nested = new URL(match[1], url);
      if (nested.origin === 'https://doral.si') await asset(nested);
    }
    buffer = Buffer.from(css);
  }
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, buffer);
}
for (const match of source.matchAll(/https?:\/\/doral\.si\/[^"'()\s<>\\]+/g)) {
  const url = new URL(match[0].replaceAll('&amp;', '&'));
  if (/\.(css|js|jpe?g|png|webp|gif|svg|woff2?|ttf|eot)(\?|$)/i.test(url.href)) await asset(url);
}
const html = source
  .replace(/(href|action)=(["'])https?:\/\/doral\.si\/?\2/gi, '$1=$2/$2')
  .replace(/https?:\/\/doral\.si(?=\/)/g, '')
  .replace(/\/\/doral\.si(?=\/)/g, '')
  .replace(/<link rel=["']canonical["'][^>]*>/gi, '')
  .replace(/<meta property=["']og:url["'][^>]*>/gi, '')
  .replace(/<form([^>]*)action=["'][^"']*["']/gi, '<form$1action="#"')
  .replace(/<script[^>]+src=["'][^"']*recaptcha[^"']*["'][^>]*><\/script>/gi, '')
  .replace(/<script[^>]+src=["'][^"']*google[^"']*["'][^>]*><\/script>/gi, '');
await fs.writeFile(path.join(dir, 'en.html'), html);
console.log('Removed layout overrides from all pages and restored the original English page.');
