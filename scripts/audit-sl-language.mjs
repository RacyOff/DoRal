import fs from 'node:fs/promises';
import path from 'node:path';
import { decode } from 'entities';

const root = path.join(process.cwd(), 'dist');
const english = /\b(?:all rights reserved|project|location|material used|year completed|view more|send an inquiry|your message|home|contact|about us|products|references|brochures|flyers|previous image|next image|project gallery|airport|agricultural machinery|ventilation systems|wood|metal|interior coatings|exterior coatings|fire protection|technical data sheet|download|search|close|previous|next)\b/i;
const allowed = [
  /^DO-RAL(?: d\.o\.o\.)?$/i, /^Facebook$/i, /^FROSIO(?: Level 3)?$/i,
  /^Inter[A-Z\d-]+$/, /^Hotel\b/, /^Mahle$/i, /^Sintal$/i, /^Aerospace$/i,
  /^ISO\b/i, /^EN\s?\d/i, /^B-s\d/i, /@/, /^https?:/i, /^\+?[\d\s.,:/()-]+$/,
  /^(?:Aquawood|Lignovit|Lignatur|Pullex|Puridur|Variopur|Protor|Pflegenset|NORFLAM|ADLER|AkzoNobel|Treet)\b/i,
  /\bWood Up\b/i, /^Lesko Windows$/i,
];

async function htmlFiles(directory, top = false) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    if (top && entry.isDirectory() && (entry.name === 'en' || entry.name === 'hr')) return [];
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(target) : entry.name.endsWith('.html') ? [target] : [];
  }));
  return nested.flat();
}

function clean(value) { return decode(value).replace(/\s+/g, ' ').trim(); }
function visibleStrings(html) {
  const visible = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const strings = [];
  for (const match of visible.matchAll(/>([^<>]+)</g)) { const value = clean(match[1]); if (value) strings.push(value); }
  for (const match of visible.matchAll(/\b(?:alt|title|placeholder|aria-label)=(['"])(.*?)\1/gi)) { const value = clean(match[2]); if (value) strings.push(value); }
  return strings;
}

const occurrences = new Map();
for (const file of await htmlFiles(root, true)) {
  const route = '/' + path.relative(root, path.dirname(file)).replaceAll('\\', '/') + '/';
  for (const value of visibleStrings(await fs.readFile(file, 'utf8'))) {
    if (!occurrences.has(value)) occurrences.set(value, new Set());
    occurrences.get(value).add(route);
  }
}
const suspects = [...occurrences]
  .filter(([value]) => english.test(value) && !allowed.some((pattern) => pattern.test(value)))
  .sort(([a], [b]) => a.localeCompare(b, 'en'));
for (const [text, routes] of suspects) console.log(`${text}\n  ${[...routes].slice(0, 5).join(', ')}`);
console.log(`\nFound ${suspects.length} suspect English strings across ${occurrences.size} unique visible Slovenian strings.`);
if (suspects.length && process.argv.includes('--strict')) process.exitCode = 1;
