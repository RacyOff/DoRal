import fs from 'node:fs/promises';
import path from 'node:path';
import { decode } from 'entities';

const root = path.join(process.cwd(), 'dist', 'hr');
const ignoredParents = /^(?:script|style|svg|path|noscript|template)$/i;
const english = /\b(?:the|and|for|with|from|this|that|your|our|you|are|was|were|will|can|has|have|into|according|choose|range|includes|suitable|application|products?|details?|coatings?|wood|metal|fire|protection|interior|exterior|water|based|colour|color|download|brochures?|flyers?|technical|surface|transparent|performance|previous|next|close|settings|cookies?|privacy|strictly|necessary|enable|disable|search|view|more|contact|home|about|description|category|categories|packaging|packing|gloss|weight|resistant|resistance|available|recommended|designed|provides|used|using|use|manufacturer|high|low|very|all|official|website|main|features?|primer|topcoat|finish|finishing|base|coat|one-component|two-component|single|solvent|epoxy|polyurethane|acrylic|alkyd|zinc|steel|tanks?|pipes?|corrosion|maintenance|construction|thinner|hardener|drying|hours?|minutes?|spray|dipping|sanding|coverage|consumption|mixing|ratio|parts?|approx|satin|semi-gloss|matt|white|black|clear|natural|doors?|windows?|furniture|system)\b/i;
const slovenian = /\b(?:les|kovino|barve|izdelek|izdelki|notranji|zunanji|povpraĹˇevanje|poĹˇlji|veÄŤ|poglej|sploĹˇni|skladiĹˇÄŤe|drobtinice|domov|letalski|zaĹˇÄŤita|povrĹˇin)\b/i;
// Frequent short leftovers that the broad word list used to miss. Keep this
// separate so the production audit remains readable and easy to extend.
const highConfidenceEnglish = /\b(?:airport|applications?|approved|charging|cleaning|creative|default|engineering|excellent|extremely|filling|fullscreen|good|grinding|machinery|operator|player|posts?|retention|showing|sorting|story|toggle|transportation|ventilation|zoom)\b/i;
const highConfidenceSlovenian = /\b(?:apartmaji|čas|hiše|letališče|mešanja|odprte|orgle|pošljite|povpraševanje|razmerje|sporočilo|spletna)\b/i;
const allowed = [
  /^DO-RAL(?: d\.o\.o\.)?$/i, /^Facebook$/i, /^FP Marketing Agency$/i, /^FROSIO(?: Level 3)?$/i,
  /^Inter[A-Z\d-]+$/, /^Soft matt$/i, /^Stylewood$/i,
  /^Vila Privillage/i, /^Hotel\b/, /^Mahle$/i, /^Sintal$/i, /^Aerospace$/i,
  /^ISO\b/i, /^EN\s?\d/i, /^B-s\d/i, /@/, /^https?:/i, /^\+?[\d\s.,:/()-]+$/,
  /^(?:\/ )?Aquawood Protor [–-] (?:Base|Finish) [DL] NG(?: - DO-RAL d\.o\.o\.)?$/,
  /^100 jedinica Aquawood/, /^ADLER (?:Door-Finish|Top-finish)\b/, /^AkzoNobel Aerospace Coatings$/,
  /^(?:\/ )?Lignatur High-solid Hartgrund LN100GK9V005259(?: - DO-RAL d\.o\.o\.)?$/,
  /^Lignatur High – Solid Hartgrund koristi se /, /^(?:\/ )?Lignovit (?:Color STQ|Interior UV 100|Protect System)(?: - DO-RAL d\.o\.o\.)?$/,
  /^Karta boja Lignovit Interior$/, /^Lignovit Interior UV 100 – boja za drvo$/,
  /^Lignovit Color STQ – boja za drvo$/,
  /^Lignovit Protect Primo \d/, /^Lesko Windows$/, /^M-Fächer Lignovit Interior UV 100_05$/,
  /^Saznajte više o /, /^Tehnički list Pyrolan Expand Base D /, /^Katalog AkzoNobel Aerospace Coatings /,
  /^Drvena fasada zaštićena od požara u Wood Upu/, /^Protupožarno zaštićeno vanjsko drvo u Wood Upu/,
  /^Drvene konstrukcije iznimno su popularne/, /^Expand Base L ili D nanosi se /, /^Ionic Base KDI nanosi se /,
  /^DO-RAL je službeni zastupnik za AkzoNobel Aerospace Coatings/, /^Intercure 99 poliasparaginska tehnologija/,
  /^Osnovna namjena Lignovit Primo impregnacije/, /^Uz Lignovit Platin možete postići/,
  /^Zahvaljujući intenzivnim istraživanjima u laboratoriju ADLER/, /^Živahne, svijetle boje ili pastelne boje/,
  /^Lignovit Sperrgrund je izvrsna nadopuna/, /^Na našoj web stranici koristimo Google Fontove/,
  /^(?:Boje i premazi za metal(?: - DO-RAL d\.o\.o\.)?|Litara boje za metal|Metal|METAL|Metal – brošure i letci(?: - DO-RAL d\.o\.o\.)?|miješalica boja za drvo i metal|premaza za metal|Premazi u boji za metal|Premazi za metal)$/,
  /^Vrata ["“]Doors["”] - DO-RAL d\.o\.o\.$/,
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
  const withoutHidden = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|svg|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const strings = [];
  for (const match of withoutHidden.matchAll(/>([^<>]+)</g)) {
    const value = clean(match[1]);
    if (value) strings.push(value);
  }
  for (const match of withoutHidden.matchAll(/\b(?:alt|title|placeholder|aria-label)=(['"])(.*?)\1/gi)) {
    const value = clean(match[2]);
    if (value) strings.push(value);
  }
  const clientUiKeys = 'shareOnFacebook|shareOnTwitter|pinIt|download|downloadImage|fullscreen|zoom|share|playVideo|previous|next|close|post|page|vendor|product_plu|post_plu|page_plu|vendor_plu|sale_badge|vendor_sold_by|featured_badge|read_more|no_results_default|show_more|show_more_details|search_placeholder|search_hist|search_hist_clear|tax_product_cat_plu|tax_product_cat|tax_product_tag_plu|tax_product_tag';
  for (const match of html.matchAll(new RegExp(`"(?:${clientUiKeys})":"((?:\\\\.|[^"\\\\])*)"`, 'g'))) {
    try {
      const value = clean(JSON.parse(`"${match[1]}"`));
      if (value) strings.push(value);
    } catch { /* Ignore malformed third-party configuration. */ }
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
  .filter(([value]) => (english.test(value) || slovenian.test(value) || highConfidenceEnglish.test(value) || highConfidenceSlovenian.test(value)) && !allowed.some((pattern) => pattern.test(value)))
  .sort(([a], [b]) => a.localeCompare(b, 'en'));

const offsetIndex = process.argv.indexOf('--offset');
const limitIndex = process.argv.indexOf('--limit');
const offset = offsetIndex >= 0 ? Number(process.argv[offsetIndex + 1] ?? 0) : 0;
const limit = limitIndex >= 0 ? Number(process.argv[limitIndex + 1] ?? suspects.length) : suspects.length;
const selectedSuspects = suspects.slice(offset, offset + limit);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(selectedSuspects.map(([text, routes]) => ({ text, routes: [...routes] })), null, 2));
} else {
  for (const [text, routes] of selectedSuspects) console.log(`${text}\n  ${[...routes].slice(0, 4).join(', ')}${routes.size > 4 ? ` (+${routes.size - 4})` : ''}`);
  console.log(`\nShowing ${selectedSuspects.length} of ${suspects.length} suspect strings (offset ${offset}) across ${occurrences.size} unique visible strings.`);
}

if (suspects.length && process.argv.includes('--strict')) process.exitCode = 1;
