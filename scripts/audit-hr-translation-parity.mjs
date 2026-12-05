import fs from 'node:fs/promises';
import path from 'node:path';
import { decode } from 'entities';

const dist = path.join(process.cwd(), 'dist');
const enRoot = path.join(dist, 'en');
const hrRoot = path.join(dist, 'hr');

async function htmlFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(target) : entry.name === 'index.html' ? [target] : [];
  }))).flat();
}

function clean(value) {
  return decode(value).replace(/\s+/g, ' ').trim();
}

function visibleStrings(html) {
  const visible = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|svg|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const strings = [];
  for (const match of visible.matchAll(/>([^<>]+)</g)) {
    const value = clean(match[1]);
    if (value) strings.push(value);
  }
  for (const match of visible.matchAll(/\b(?:alt|title|placeholder|aria-label)=(['"])(.*?)\1/gi)) {
    const value = clean(match[2]);
    if (value) strings.push(value);
  }
  return strings;
}

const unchanged = new Map();
for (const enFile of await htmlFiles(enRoot)) {
  const relative = path.relative(enRoot, enFile);
  const hrFile = path.join(hrRoot, relative);
  const [enHtml, hrHtml] = await Promise.all([
    fs.readFile(enFile, 'utf8'),
    fs.readFile(hrFile, 'utf8'),
  ]);
  const hrValues = new Set(visibleStrings(hrHtml));
  const route = `/hr/${path.dirname(relative).replaceAll('\\', '/').replace(/^\.$/, '')}`.replace(/\/$/, '') + '/';
  for (const value of new Set(visibleStrings(enHtml))) {
    if (!hrValues.has(value) || !/[A-Za-z]/.test(value) || value.split(/\s+/).length < 2) continue;
    if (!unchanged.has(value)) unchanged.set(value, new Set());
    unchanged.get(value).add(route);
  }
}

const results = [...unchanged]
  .map(([text, routes]) => ({ text, routes: [...routes] }))
  .sort((a, b) => a.text.localeCompare(b.text, 'en'));

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(results, null, 2));
} else {
  for (const { text, routes } of results) {
    console.log(`${text}\n  ${routes.slice(0, 4).join(', ')}${routes.length > 4 ? ` (+${routes.length - 4})` : ''}`);
  }
  console.log(`\n${results.length} unchanged multi-word strings shared by English and Croatian pages.`);
}

