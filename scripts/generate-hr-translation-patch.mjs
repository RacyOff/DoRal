import fs from 'node:fs/promises';
import path from 'node:path';
import { decode } from 'entities';

const offset = Number(process.argv[2] ?? 0);
const limit = Number(process.argv[3] ?? 175);
const mode = process.argv[4] ?? 'add';

const english = /\b(?:the|and|for|with|from|this|that|your|our|you|are|was|were|will|can|has|have|into|according|choose|range|includes|suitable|application|products?|details?|coatings?|wood|metal|fire|protection|interior|exterior|water|based|colour|color|download|brochures?|flyers?|technical|surface|transparent|performance|previous|next|close|settings|cookies?|privacy|strictly|necessary|enable|disable|search|view|more|contact|home|about|description|category|categories|packaging|packing|gloss|weight|resistant|resistance|available|recommended|designed|provides|used|using|use|manufacturer|high|low|very|all|official|website|main|features?|primer|topcoat|finish|finishing|base|coat|one-component|two-component|single|solvent|epoxy|polyurethane|acrylic|alkyd|zinc|steel|tanks?|pipes?|corrosion|maintenance|construction|thinner|hardener|drying|hours?|minutes?|spray|dipping|sanding|coverage|consumption|mixing|ratio|parts?|approx|satin|semi-gloss|matt|white|black|clear|natural|doors?|windows?|furniture|system)\b/i;
const slovenian = /\b(?:les|kovino|barve|izdelek|izdelki|notranji|zunanji|povpraĹˇevanje|poĹˇlji|veÄŤ|poglej|sploĹˇni|skladiĹˇÄŤe|drobtinice|domov|letalski|zaĹˇÄŤita|povrĹˇin)\b/i;
const allowed = [/^DO-RAL(?: d\.o\.o\.)?$/i, /^Facebook$/i, /^FP Marketing Agency$/i, /^FROSIO(?: Level 3)?$/i, /^Inter[A-Z\d-]+$/, /^Soft matt$/i, /^Stylewood$/i, /^Vila Privillage/i, /^Hotel\b/, /^Mahle$/i, /^Sintal$/i, /^Aerospace$/i, /^ISO\b/i, /^EN\s?\d/i, /^B-s\d/i, /@/, /^https?:/i, /^\+?[\d\s.,:/()-]+$/];

async function htmlFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(target) : entry.name.endsWith('.html') ? [target] : [];
  }))).flat();
}

function strings(html) {
  const cleanHtml = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const values = [];
  for (const match of cleanHtml.matchAll(/>([^<>]+)</g)) values.push(match[1]);
  for (const match of cleanHtml.matchAll(/\b(?:alt|title|placeholder|aria-label)=(['"])(.*?)\1/gi)) values.push(match[2]);
  return values.map((value) => decode(value).replace(/\s+/g, ' ').trim()).filter(Boolean);
}

const unique = new Set();
for (const file of await htmlFiles(path.join(process.cwd(), 'dist', 'hr'))) {
  for (const value of strings(await fs.readFile(file, 'utf8'))) unique.add(value);
}
const suspects = [...unique]
  .filter((value) => (english.test(value) || slovenian.test(value)) && !allowed.some((pattern) => pattern.test(value)))
  .sort((a, b) => a.localeCompare(b, 'en'))
  .slice(offset, offset + limit)
  .map((text) => ({ text }));

async function translate(text) {
  const url = new URL('https://translate.googleapis.com/translate_a/single');
  url.searchParams.set('client', 'gtx');
  url.searchParams.set('sl', 'en');
  url.searchParams.set('tl', 'hr');
  url.searchParams.set('dt', 't');
  url.searchParams.set('q', text);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(url);
    if (response.ok) {
      const body = await response.json();
      return body[0].map((part) => part[0]).join('');
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }
  throw new Error(`Translation failed: ${text.slice(0, 80)}`);
}

const translations = [];
for (let index = 0; index < suspects.length; index += 8) {
  const batch = suspects.slice(index, index + 8);
  const translated = await Promise.all(batch.map(({ text }) => translate(text)));
  translations.push(...batch.map(({ text }, itemIndex) => [text, translated[itemIndex]]));
}

const lines = translations.map(([from, to]) => `+  [${JSON.stringify(from)}, ${JSON.stringify(to)}],`).join('\n');
if (mode === 'add') {
  process.stdout.write(`*** Begin Patch\n*** Add File: C:\\Users\\HP\\Downloads\\DoRal\\src\\lib\\hr-generated-translations.mjs\n+export const generatedHrTranslations = new Map([\n${lines}\n+]);\n*** End Patch`);
} else {
  process.stdout.write(`*** Begin Patch\n*** Update File: C:\\Users\\HP\\Downloads\\DoRal\\src\\lib\\hr-generated-translations.mjs\n@@\n-]);\n${lines}\n+]);\n*** End Patch`);
}
