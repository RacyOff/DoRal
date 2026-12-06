import fs from 'node:fs/promises';
import path from 'node:path';
import { decode } from 'entities';

const root = path.join(process.cwd(), 'dist', 'en');
const slovenian = /\b(?:barve|brošure|domov|izdelek|izdelki|izdelka|kontakt|kontakti|kovina|kovino|les|lesene|letaki|letališče|lokacija|mešalnica|nabava|notranji|okna|orgle|pogoji|pošljite|povpraševanje|premazi|prodaja|projekt|računovodstvo|skladišče|sporočilo|splošni|tehnologija|uporabljen|uporabljeni|več|ventilacijski|vrata|zaščita|zunanji)\b/i;
const slovenianCharacters = /[čšž]/i;
const allowed = [
  /^DO-RAL(?: d\.o\.o\.)?$/i,
  /^Lesko Windows$/i,
  /^Viktor Gerdun$/i,
  /^Rakičan, Murska Sobota$/i,
  /^Škofja Loka$/i,
  /^(?:Jože Pučnik Airport|Rakičan Sports Hall|Rakičan, Murska Sobota)$/i,
  /^(?:Nina Kovač|Špela Ferlan|Robert Valant, Blaž Kusetić|Herman Kopač|Klemen Štremfelj)$/i,
  /^(?:4220 )?Škofja Loka$/i,
  /^Kidričeva cesta 94,?(?: 4220 Škofja Loka)?$/i,
  /^Hotel Soča(?: - DO-RAL d\.o\.o\.)?$/i,
  /^Jože Pučnik Airport - DO-RAL d\.o\.o\.$/i,
  /^(?:New )?Rakičan Sports Hall(?: - DO-RAL d\.o\.o\.)?.*$/i,
  /^The new sports hall in Rakičan near Murska Sobota\b/i,
  /^Salon [“"»].*Bonboniera Kraš.*$/i,
  /^Orglarstvo Škrabl \(Organ Building Škrabl\)$/i,
  /^Gužič–Trplan Architects website$/i,
  /^Slovenščina$/i,
  /@/,
  /^https?:/i,
  /^\+?[\d\s.,:/()-]+$/,
];

async function htmlFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(target) : entry.name.endsWith('.html') ? [target] : [];
  }));
  return nested.flat();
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

const occurrences = new Map();
for (const file of await htmlFiles(root)) {
  const route = '/' + path.relative(path.join(process.cwd(), 'dist'), path.dirname(file)).replaceAll('\\', '/') + '/';
  for (const value of visibleStrings(await fs.readFile(file, 'utf8'))) {
    if (!occurrences.has(value)) occurrences.set(value, new Set());
    occurrences.get(value).add(route);
  }
}

const suspects = [...occurrences]
  .filter(([value]) => (slovenian.test(value) || slovenianCharacters.test(value)) && !allowed.some((pattern) => pattern.test(value)))
  .sort(([a], [b]) => a.localeCompare(b, 'sl'));

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(suspects.map(([text, routes]) => ({ text, routes: [...routes] })), null, 2));
} else {
  for (const [text, routes] of suspects) console.log(`${text}\n  ${[...routes].join(', ')}`);
  console.log(`\nFound ${suspects.length} suspect Slovenian strings across ${occurrences.size} unique visible English strings.`);
}

if (suspects.length && process.argv.includes('--strict')) process.exitCode = 1;
