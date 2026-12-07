import fs from 'node:fs/promises';
import path from 'node:path';
import { teamCards } from './team-cards.mjs';
import { enhanceInternationalPage } from './internationalization.mjs';

const contactCards = await fs.readFile(path.join(process.cwd(), 'src/fragments/contact-cards.html'), 'utf8');
export const aerospacePdf = '/documents/Akzonobel-Aerospace-Q4-2025-QPL.pdf';

// Match balanced elements so replacing a container preserves its surrounding layout.
export function elementRange(html, pattern) {
  const opening = pattern.exec(html);
  if (!opening) throw new Error(`Missing source element: ${pattern}`);
  const tag = opening[1];
  const tokens = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
  tokens.lastIndex = opening.index;
  let depth = 0, token;
  while ((token = tokens.exec(html))) {
    depth += token[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return { start: opening.index, end: tokens.lastIndex, closing: token.index };
  }
  throw new Error(`Unclosed source element: ${pattern}`);
}

function replaceElement(html, pattern, replacement) {
  const { start, end } = elementRange(html, pattern);
  return html.slice(0, start) + replacement + html.slice(end);
}

function addFireProtectionLinks(html, english) {
  const prefix = english ? '/en/product-category/paints-and-coatings-for-wood/' : '/kategorija-izdelka/barve-in-premazi-za-les/';
  const root = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const internalRoute = prefix + (english ? 'internal-coatings/fire-protection-for-wood/' : 'notranji-premazi/protipozarna-lesna-zascita/');
  const externalRoute = prefix + (english ? 'external-coatings/fire-protection-for-wood/' : 'zunanji-premazi/protipozarna-lesna-zascita/');
  const labels = english
    ? { fire: 'Fire protection for wood', internal: 'Interior protection', external: 'Exterior protection' }
    : { fire: 'Protipožarna lesna zaščita', internal: 'Notranja zaščita', external: 'Zunanja zaščita' };
  html = html.replace(new RegExp(`(<a\\b[^>]*href="${root}"[^>]*>[\\s\\S]*?<\\/a>\\s*<ul\\b[^>]*>)`, 'g'), (opening) => {
    const tabindex = opening.includes('tabindex="-1"') ? ' tabindex="-1"' : '';
    return `${opening}\n<li class="menu-item menu-item-type-custom menu-item-has-children doral-fire-overview-menu-item"><a href="${fireProtectionOverviewRoute(english)}" class="elementor-sub-item"${tabindex}>${labels.fire}</a>
<ul class="sub-menu elementor-nav-menu--dropdown">
  <li class="menu-item menu-item-type-custom doral-fire-protection-menu-item"><a href="${internalRoute}" class="elementor-sub-item"${tabindex}>${labels.internal}</a></li>
  <li class="menu-item menu-item-type-custom doral-fire-protection-menu-item"><a href="${externalRoute}" class="elementor-sub-item"${tabindex}>${labels.external}</a></li>
</ul></li>`;
  });
  return html;
}

function aerospaceCard(english, croatian) {
  const route = croatian ? aviationRoutes.hr : english ? aviationRoutes.en : aviationRoutes.sl;
  return `<div class="elementor-column elementor-element elementor-col-25 elementor-inner-column doral-aerospace-column"><div class="elementor-column-wrap elementor-element-populated"><div class="elementor-widget-wrap"><article class="doral-aerospace-card" aria-labelledby="doral-aerospace-title">
    <a class="doral-aerospace-image" href="${route}" aria-label="Aerospace"><img src="/media/FIA_SAAB.jpg" alt="${croatian ? 'Zrakoplov Saab GE Aerospace u letu' : english ? 'GE Aerospace Saab aircraft in flight' : 'Letalo Saab GE Aerospace med letom'}" width="1920" height="1080" loading="lazy"></a>
    <h2 id="doral-aerospace-title"><a href="${route}">Aerospace</a></h2>
    <div class="button-widget"><div class="button-container"><a class="industrium-button" href="${route}">${english ? 'View more' : 'Poglej več'}<svg viewBox="0 0 13 13" aria-hidden="true"><path d="M1 1l10 10M3 11h8V3"></path></svg></a></div></div>
  </article></div></div></div>`;
}

export const aviationRoutes = {
  sl: '/kategorija-izdelka/barve-in-premazi-za-kovino/letalski-programi/',
  en: '/en/product-category/paints-and-coatings-for-metal/aviation-programs/',
  hr: '/hr/product-category/paints-and-coatings-for-metal/aviation-programs/',
};

function addAviationLinks(html, english) {
  const ship = english ? '/en/product-category/paints-and-coatings-for-metal/ship-program/' : '/kategorija-izdelka/barve-in-premazi-za-kovino/ladijski-program/';
  const escaped = ship.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(new RegExp(`<li\\b[^>]*>\\s*<a\\b[^>]*href="${escaped}"[^>]*>[\\s\\S]*?<\\/a>\\s*<\\/li>`, 'g'), item => `${item}\n<li class="menu-item menu-item-type-custom doral-aviation-menu-item"><a href="${english ? aviationRoutes.en : aviationRoutes.sl}" class="elementor-sub-item"${item.includes('tabindex="-1"') ? ' tabindex="-1"' : ''}>${english ? 'Aviation programs' : 'Letalski program'}</a></li>`);
}

function addAviationCategoryCard(html, english = false, croatian = false) {
  if (html.includes('doral-aviation-category-card')) return html;
  const sectionPattern = /<(section)\b[^>]*\bdata-id="b4b15ef"[^>]*>/i;
  if (!sectionPattern.test(html)) return html;
  const sectionRange = elementRange(html, sectionPattern);
  let section = html.slice(sectionRange.start, sectionRange.end).replaceAll('elementor-col-33', 'elementor-col-25');
  const row = elementRange(section, /<(div)\b[^>]*class="elementor-row"[^>]*>/i);
  const route = croatian ? aviationRoutes.hr : english ? aviationRoutes.en : aviationRoutes.sl;
  const label = croatian ? 'Aerospace' : english ? 'Aviation programs' : 'Letalski program';
  const buttonLabel = english ? 'View more' : 'Poglej več';
  const card = `<div class="elementor-column elementor-col-25 elementor-inner-column elementor-element doral-aviation-category-card" data-element_type="column">
    <div class="elementor-column-wrap elementor-element-populated"><div class="elementor-widget-wrap">
      <div class="elementor-element elementor-widget elementor-widget-image" data-element_type="widget" data-widget_type="image.default"><div class="elementor-widget-container"><div class="elementor-image">
        <a href="${route}"><img width="1920" height="1080" src="/media/FIA_SAAB.jpg" alt="${croatian ? 'Zrakoplov Saab GE Aerospace u letu' : english ? 'GE Aerospace Saab aircraft in flight' : 'Letalo Saab GE Aerospace med letom'}" loading="lazy"></a>
      </div></div></div>
      <div class="elementor-element elementor-widget elementor-widget-heading" data-element_type="widget" data-widget_type="heading.default"><div class="elementor-widget-container">
        <h2 class="elementor-heading-title elementor-size-default"><a href="${route}">${label}</a></h2>
      </div></div>
      <div class="elementor-element elementor-widget elementor-widget-industrium_button" data-element_type="widget" data-widget_type="industrium_button.default"><div class="elementor-widget-container">
        <div class="button-widget"><div class="button-container"><a class="industrium-button" href="${route}">${buttonLabel}<svg viewBox="0 0 13 20" aria-hidden="true"><polyline points="0.5 19.5 3 19.5 12.5 10 3 0.5"></polyline></svg></a></div></div>
      </div></div>
    </div></div>
  </div>`;
  section = section.slice(0, row.closing) + card + section.slice(row.closing);
  return html.slice(0, sectionRange.start) + section + html.slice(sectionRange.end);
}

const woodCategoryRoutes = {
  sl: {
    root: '/kategorija-izdelka/barve-in-premazi-za-les/',
    internal: '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/',
    external: '/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/',
    fire: '/kategorija-izdelka/barve-in-premazi-za-les/protipozarna-lesna-zascita/',
    internalFire: '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/',
    externalFire: '/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/protipozarna-lesna-zascita/',
  },
  en: {
    root: '/en/product-category/paints-and-coatings-for-wood/',
    internal: '/en/product-category/paints-and-coatings-for-wood/internal-coatings/',
    external: '/en/product-category/paints-and-coatings-for-wood/external-coatings/',
    fire: '/en/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/',
    internalFire: '/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/',
    externalFire: '/en/product-category/paints-and-coatings-for-wood/external-coatings/fire-protection-for-wood/',
  },
  hr: {
    root: '/hr/product-category/paints-and-coatings-for-wood/',
    internal: '/hr/product-category/paints-and-coatings-for-wood/internal-coatings/',
    external: '/hr/product-category/paints-and-coatings-for-wood/external-coatings/',
    fire: '/hr/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/',
    internalFire: '/hr/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/',
    externalFire: '/hr/product-category/paints-and-coatings-for-wood/external-coatings/fire-protection-for-wood/',
  },
};

function addWoodFireCategoryCard(html, route, english, croatian = false) {
  if (html.includes('doral-fire-category-card')) return html;
  const routes = croatian ? woodCategoryRoutes.hr : english ? woodCategoryRoutes.en : woodCategoryRoutes.sl;
  const variants = {
    [routes.root]: { sectionId: '397fe7b', sourceCardId: 'de285ae', fromWidth: 'elementor-col-50', toWidth: 'elementor-col-33', href: routes.fire, image: '/media/treet-wood-up-paris.jpg', alt: croatian ? 'Protupožarno zaštićena drvena obloga' : english ? 'Fire-protected timber cladding' : 'Protipožarno zaščitena lesena obloga' },
    [routes.internal]: { sectionId: '4a06ef2', sourceCardId: 'c69237d', fromWidth: 'elementor-col-50', toWidth: 'elementor-col-50', href: routes.internalFire, image: '/wp-content/uploads/2023/04/notranje_povrsine.jpg', alt: english ? 'Fire-protected interior timber surfaces' : 'Protipožarno zaščitene notranje lesene površine' },
    [routes.external]: { sectionId: '4a06ef2', sourceCardId: 'c69237d', fromWidth: 'elementor-col-33', toWidth: 'elementor-col-25', href: routes.externalFire, image: '/media/treet-wood-up-paris.jpg', alt: english ? 'Fire-protected exterior timber at Wood Up in Paris' : 'Protipožarno zaščiten zunanji les na objektu Wood Up v Parizu' },
  };
  const variant = variants[route];
  if (!variant) return html;

  const sectionPattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${variant.sectionId}"[^>]*>`, 'i');
  const sectionRange = elementRange(html, sectionPattern);
  let section = html.slice(sectionRange.start, sectionRange.end).replaceAll(variant.fromWidth, variant.toWidth);
  const sourcePattern = new RegExp(`<(div)\\b[^>]*\\bdata-id="${variant.sourceCardId}"[^>]*>`, 'i');
  const sourceRange = elementRange(section, sourcePattern);
  let card = section.slice(sourceRange.start, sourceRange.end);
  const oldHref = card.match(/href="([^"]+)"/i)?.[1];
  if (!oldHref) return html;

  card = card
    .replace('elementor-inner-column', 'elementor-inner-column doral-fire-category-card')
    .replace(/data-id="([^"]+)"/g, (_, id) => `data-id="fire-${id}"`)
    .replaceAll(oldHref, variant.href)
    .replace(/<img\b[^>]*>/i, `<img width="520" height="350" src="${variant.image}" alt="${variant.alt}" loading="lazy">`)
    .replace(/(<h2 class="elementor-heading-title elementor-size-default"><a\b[^>]*>)[\s\S]*?(<\/a><\/h2>)/i, `$1${english ? 'Fire protection for wood' : 'Protipožarna lesna zaščita'}$2`)
    .replace(/\s+target="_blank"/g, '');

  const row = elementRange(section, /<(div)\b[^>]*class="elementor-row"[^>]*>/i);
  section = section.slice(0, row.closing) + card + section.slice(row.closing);
  return html.slice(0, sectionRange.start) + section + html.slice(sectionRange.end);
}

function fixCategoryOverviewLinks(html) {
  return html
    .replaceAll('/izdelki/barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/vodni-materiali-lignovit/', '/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/vodni-materiali-lignovit/')
    .replaceAll('/izdelki/barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/topilni-materiali-pullex/', '/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/topilni-materiali-pullex/')
    .replaceAll('/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/aqueous-coatings/', '/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/water-based-coatings/')
    .replaceAll('/izdelki/barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/specialni-produkti/', '/en/product-category/paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/special-products/');
}

export const publicationRoutes = {
  overview: '/brosure-in-letaki/',
  wood: '/brosure-in-letaki/les/',
  metal: '/brosure-in-letaki/kovina/',
  enOverview: '/en/brochures-and-flyers/',
  enWood: '/en/brochures-and-flyers/wood/',
  enMetal: '/en/brochures-and-flyers/metal/',
};

export const coatingsOverviewRoutes = {
  sl: '/barve-in-premazi/',
  en: '/en/paints-and-coatings/',
  hr: '/hr/paints-and-coatings/',
};

const mixSystemRoutes = new Set([
  '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/mix-sistem/',
  '/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/mix-system/',
  '/hr/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/mix-system/',
]);

function addCoatingsOverviewLink(html, route) {
  const destination = route.startsWith('/hr/')
    ? coatingsOverviewRoutes.hr
    : route.startsWith('/en/')
      ? coatingsOverviewRoutes.en
      : coatingsOverviewRoutes.sl;
  const menuId = route.startsWith('/en/') || route.startsWith('/hr/')
    ? 'menu-item-19939'
    : 'menu-item-15156';
  const linked = html
    .replaceAll('href="/#premazi"', `href="${destination}"`)
    .replaceAll("href='/#premazi'", `href='${destination}'`);
  const menuLink = new RegExp(`(<li\\b[^>]*\\b${menuId}\\b[^>]*>\\s*<a\\b[^>]*\\bhref=)(["'])#\\2`, 'g');
  return linked.replace(menuLink, (_match, opening, quote) => `${opening}${quote}${destination}${quote}`);
}

function addPublicationLinks(html, route, english) {
  const routes = english
    ? { overview: publicationRoutes.enOverview, wood: publicationRoutes.enWood, metal: publicationRoutes.enMetal }
    : { overview: publicationRoutes.overview, wood: publicationRoutes.wood, metal: publicationRoutes.metal };
  const labels = english
    ? { root: 'Brochures and flyers', wood: 'Wood', metal: 'Metal', brochures: 'Brochures', flyers: 'Flyers', colours: 'Colour charts' }
    : { root: 'Brošure in letaki', wood: 'Les', metal: 'Kovina', brochures: 'Brošure', flyers: 'Letaki', colours: 'Barvne karte' };
  const isPublicationPage = route.startsWith(routes.overview);
  const isWood = route === routes.wood;
  const isMetal = route === routes.metal;
  const menuId = english ? 'menu-item-20029' : 'menu-item-15627';
  const menu = (tabindex) => `<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children ${menuId} doral-publications-menu${isPublicationPage ? ' current-menu-ancestor' : ''}"><a href="${routes.overview}" class="elementor-item${route === routes.overview ? ' elementor-item-active' : ''}"${tabindex}>${labels.root}</a>
<ul class="sub-menu elementor-nav-menu--dropdown">
  <li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children${isWood ? ' current-menu-ancestor current-menu-parent' : ''}"><a href="${routes.wood}" class="elementor-sub-item${isWood ? ' elementor-item-active' : ''}"${tabindex}>${labels.wood}</a>
    <ul class="sub-menu elementor-nav-menu--dropdown">
      <li class="menu-item menu-item-type-custom"><a href="${routes.wood}#brochures" class="elementor-sub-item"${tabindex}>${labels.brochures}</a></li>
      <li class="menu-item menu-item-type-custom"><a href="${routes.wood}#flyers" class="elementor-sub-item"${tabindex}>${labels.flyers}</a></li>
      <li class="menu-item menu-item-type-custom"><a href="${routes.wood}#colour-charts" class="elementor-sub-item"${tabindex}>${labels.colours}</a></li>
    </ul>
  </li>
  <li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children${isMetal ? ' current-menu-ancestor current-menu-parent' : ''}"><a href="${routes.metal}" class="elementor-sub-item${isMetal ? ' elementor-item-active' : ''}"${tabindex}>${labels.metal}</a>
    <ul class="sub-menu elementor-nav-menu--dropdown">
      <li class="menu-item menu-item-type-custom"><a href="${routes.metal}#brochures" class="elementor-sub-item"${tabindex}>${labels.brochures}</a></li>
      <li class="menu-item menu-item-type-custom"><a href="${routes.metal}#flyers" class="elementor-sub-item"${tabindex}>${labels.flyers}</a></li>
    </ul>
  </li>
</ul>
</li>`;
  const escapedRoute = routes.overview.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<li\\b[^>]*\\b${menuId}\\b[^>]*>\\s*<a\\b[^>]*href=["']${escapedRoute}["'][^>]*>[\\s\\S]*?<\\/a>\\s*<\\/li>`, 'g');
  return html.replace(pattern, match => menu(match.includes('tabindex="-1"') ? ' tabindex="-1"' : ''));
}

const referenceRoutes = {
  sl: '/reference/',
  en: '/en/references/',
  hr: '/hr/references/',
};

const rakicanReference = {
  image: '/media/references/sportna-dvorana-rakican.jpg',
  routes: {
    sl: '/portfolio/sportna-dvorana-rakican/',
    en: '/en/portfolio/rakican-sports-hall/',
    hr: '/hr/portfolio/rakican-sports-hall/',
  },
  productRoutes: {
    sl: '/izdelek/norflam-w310-nt-deco/',
    en: '/en/product/norflam-w310-nt-deco/',
    hr: '/hr/product/norflam-w310-nt-deco/',
  },
  copy: {
    sl: {
      title: 'Športna dvorana Rakičan',
      eyebrow: 'Reference – les',
      description: 'Nova športna dvorana v Rakičanu pri Murski Soboti ima leseno fasadno oblogo, zaščiteno s protipožarnim premazom NORFLAM® W310 NT Deco.',
      material: 'Uporabljen material', project: 'Projekt', location: 'Lokacija', year: 'Leto izvedbe', photo: 'Fotografija',
      locationValue: 'Rakičan, Murska Sobota', product: 'Poglej izdelek', back: 'Nazaj na reference', more: 'Poglej več',
      alt: 'Nova športna dvorana Rakičan z leseno fasado, zaščiteno s premazom NORFLAM W310 NT Deco',
    },
    en: {
      title: 'Rakičan Sports Hall',
      eyebrow: 'References – wood',
      description: 'The new sports hall in Rakičan near Murska Sobota features timber facade cladding protected with the NORFLAM® W310 NT Deco fire-retardant coating.',
      material: 'Material used', project: 'Project', location: 'Location', year: 'Year completed', photo: 'Photo',
      locationValue: 'Rakičan, Murska Sobota', product: 'View product', back: 'Back to references', more: 'View more',
      alt: 'New Rakičan Sports Hall with timber facade protected by NORFLAM W310 NT Deco',
    },
    hr: {
      title: 'Sportska dvorana Rakičan',
      eyebrow: 'Reference – drvo',
      description: 'Nova sportska dvorana u Rakičanu kod Murske Sobote ima drvenu fasadnu oblogu zaštićenu protupožarnim premazom NORFLAM® W310 NT Deco.',
      material: 'Upotrijebljeni materijal', project: 'Projekt', location: 'Lokacija', year: 'Godina izvedbe', photo: 'Fotografija',
      locationValue: 'Rakičan, Murska Sobota', product: 'Pogledajte proizvod', back: 'Natrag na reference', more: 'Saznajte više',
      alt: 'Nova sportska dvorana Rakičan s drvenom fasadom zaštićenom premazom NORFLAM W310 NT Deco',
    },
  },
};

function referenceLanguage(route, english, croatian) {
  return croatian || route.startsWith('/hr/') ? 'hr' : english || route.startsWith('/en/') ? 'en' : 'sl';
}

function addReferenceLinks(html, route, english, croatian = false) {
  // Croatian pages are rendered from the English mirror, so match the English
  // source URL but emit the final Croatian destination and labels.
  const sourceReferenceRoute = english ? referenceRoutes.en : referenceRoutes.sl;
  const referenceRoute = croatian ? referenceRoutes.hr : sourceReferenceRoute;
  const menuId = english ? 'menu-item-20326' : 'menu-item-17522';
  const labels = croatian
    ? { root: 'Reference', wood: 'Drvo', metal: 'Metal' }
    : english
      ? { root: 'References', wood: 'Wood', metal: 'Metal' }
      : { root: 'Reference', wood: 'Les', metal: 'Kovina' };
  const anchors = croatian
    ? { wood: 'drvo', metal: 'metal' }
    : english
      ? { wood: 'wood', metal: 'metal' }
      : { wood: 'les', metal: 'kovina' };
  const isReferencePage = route === referenceRoute || Object.values(rakicanReference.routes).includes(route);
  const menu = (tabindex) => `<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children ${menuId} doral-references-menu${isReferencePage ? ' current-menu-ancestor current-menu-parent' : ''}"><a href="${referenceRoute}" class="elementor-item${isReferencePage ? ' elementor-item-active' : ''}"${tabindex}>${labels.root}</a>
<ul class="sub-menu elementor-nav-menu--dropdown">
  <li class="menu-item menu-item-type-custom"><a href="${referenceRoute}#${anchors.wood}" class="elementor-sub-item"${tabindex}>${labels.wood}</a></li>
  <li class="menu-item menu-item-type-custom"><a href="${referenceRoute}#${anchors.metal}" class="elementor-sub-item"${tabindex}>${labels.metal}</a></li>
</ul>
</li>`;
  const escapedRoute = sourceReferenceRoute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<li\\b[^>]*\\b${menuId}\\b[^>]*>\\s*<a\\b[^>]*href=["']${escapedRoute}["'][^>]*>[\\s\\S]*?<\\/a>\\s*<\\/li>`, 'g');
  return html.replace(pattern, match => menu(match.includes('tabindex="-1"') ? ' tabindex="-1"' : ''));
}

const woodReferenceSlugs = new Set([
  'hotel-bohinj',
  'hotel-soca',
  'okna-lesko',
  'lesko-windows',
  'medgeneracijski-center-bled',
  'intergenerational-center-bled',
  'vrata-doors',
  'doors-doors',
  'terme-dobrna',
  'terme-dobrna-spa',
  'vila-pavlina',
  'orgle-opus-400',
  'organs-katowice-opus-400',
  'salon-bonboniera-kras',
  'hotel-bohinj-2',
  'vila-privillage-stare',
]);

function splitReferencePage(html, english, croatian = false) {
  const loopPattern = /<(div)\b[^>]*class="[^"]*\belementor-loop-container\b[^"]*"[^>]*>/i;
  const loopRange = elementRange(html, loopPattern);
  const loop = html.slice(loopRange.start, loopRange.end);
  const style = loop.match(/<style\b[^>]*>[\s\S]*?<\/style>/i)?.[0] ?? '';
  const items = [];
  let cursor = 0;

  while (cursor < loop.length) {
    const remainder = loop.slice(cursor);
    const opening = /<(div)\b[^>]*\bdata-elementor-type="loop-item"[^>]*>/i.exec(remainder);
    if (!opening) break;
    const itemRange = elementRange(remainder.slice(opening.index), /<(div)\b[^>]*\bdata-elementor-type="loop-item"[^>]*>/i);
    items.push(remainder.slice(opening.index + itemRange.start, opening.index + itemRange.end));
    cursor += opening.index + itemRange.end;
  }

  if (!items.length) return html;

  const wood = [];
  const metal = [];
  for (const item of items) {
    const slug = item.match(/href="\/(?:en\/)?portfolio\/([^/]+)\//i)?.[1];
    (slug && woodReferenceSlugs.has(slug) ? wood : metal).push(item);
  }

  const language = referenceLanguage('', english, croatian);
  const copy = rakicanReference.copy[language];
  const referenceRoute = rakicanReference.routes[language];
  const newCard = items[0]
    .replace(/class="([^"]*\be-loop-item\b[^"]*)"/, 'class="$1 doral-rakican-reference-card"')
    .replace(/href="\/(?:en\/)?portfolio\/[^\"]+\//g, `href="${referenceRoute}`)
    .replace(/<img\b[^>]*>/i, `<img decoding="async" width="960" height="720" src="${rakicanReference.image}" alt="${copy.alt}" loading="lazy">`)
    .replace(/(<h3\b[^>]*>\s*<a\b[^>]*>)[\s\S]*?(<\/a>\s*<\/h3>)/i, `$1${copy.title}$2`)
    .replace(/(<span class="elementor-button-text">)[\s\S]*?(<\/span>)/i, `$1${copy.more}$2`);
  wood.unshift(newCard);

  const ids = croatian ? { wood: 'drvo', metal: 'metal' } : english ? { wood: 'wood', metal: 'metal' } : { wood: 'les', metal: 'kovina' };
  const labels = croatian ? { wood: 'Drvo', metal: 'Metal' } : english ? { wood: 'Wood', metal: 'Metal' } : { wood: 'Les', metal: 'Kovina' };
  const section = (id, label, cards) => `<section id="${id}" class="doral-reference-section" aria-labelledby="${id}-title">
    <h2 id="${id}-title" class="doral-reference-section__title">${label}</h2>
    <div class="doral-reference-grid">${cards.join('\n')}</div>
  </section>`;
  const replacement = `<div class="elementor-loop-container doral-reference-groups">${style}${section(ids.wood, labels.wood, wood)}${section(ids.metal, labels.metal, metal)}</div>`;
  return html.slice(0, loopRange.start) + replacement + html.slice(loopRange.end);
}

function rakicanReferencePage(html, route) {
  const language = route.startsWith('/hr/') ? 'hr' : route.startsWith('/en/') ? 'en' : 'sl';
  if (route !== rakicanReference.routes[language]) return html;
  const copy = rakicanReference.copy[language];
  const referencesRoute = referenceRoutes[language];
  const productRoute = rakicanReference.productRoutes[language];
  const content = `<main class="doral-reference-detail">
    <nav class="doral-reference-detail__breadcrumb" aria-label="${language === 'en' ? 'Breadcrumb' : language === 'hr' ? 'Navigacija' : 'Drobtinice'}"><a href="${referencesRoute}">${language === 'en' ? 'References' : 'Reference'}</a><span aria-hidden="true">/</span><span aria-current="page">${copy.title}</span></nav>
    <header class="doral-reference-detail__header"><p>${copy.eyebrow}</p><h1>${copy.title}</h1></header>
    <div class="doral-reference-detail__layout">
      <figure class="doral-reference-detail__image"><img src="${rakicanReference.image}" width="960" height="720" alt="${copy.alt}"><figcaption>${copy.photo}: Pomurec.com</figcaption></figure>
      <section class="doral-reference-detail__content" aria-label="${copy.title}"><p class="doral-reference-detail__lead">${copy.description}</p><dl>
        <div><dt>${copy.material}</dt><dd><a href="${productRoute}">NORFLAM® W310 NT Deco</a></dd></div>
        <div><dt>${copy.project}</dt><dd>${copy.title}</dd></div>
        <div><dt>${copy.location}</dt><dd>${copy.locationValue}</dd></div>
        <div><dt>${copy.year}</dt><dd>2026</dd></div>
      </dl><div class="doral-reference-detail__actions"><a class="doral-norflam-button" href="${productRoute}">${copy.product}</a><a class="doral-reference-detail__back" href="${referencesRoute}#${language === 'sl' ? 'les' : language === 'hr' ? 'drvo' : 'wood'}">${copy.back}</a></div></section>
    </div>
  </main>`;
  html = replaceElement(html, /<(div)\b[^>]*\bdata-elementor-type="single-post"[^>]*>/i, content);
  html = html.replaceAll('Hotel Bohinj', copy.title);
  html = html.replaceAll('Hotel%20Bohinj%20-%20DO-RAL%20d.o.o.', encodeURIComponent(`${copy.title} - DO-RAL d.o.o.`));
  html = html.replaceAll('https:\\/\\/doral.si\\/wp-content\\/uploads\\/2021\\/04\\/hotel-bohinj.jpg', 'https:\\/\\/doral.si\\/media\\/references\\/sportna-dvorana-rakican.jpg');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${copy.title} - DO-RAL d.o.o.</title>`);
  html = html.replace(/<meta\b[^>]*property="og:title"[^>]*>/i, `<meta property="og:title" content="${copy.title} - DO-RAL d.o.o.">`);
  html = html.replace(/<meta\b[^>]*property="og:image"[^>]*>/i, `<meta property="og:image" content="${rakicanReference.image}">`);
  html = html.replace(/<meta\b[^>]*property="og:image:width"[^>]*>/i, '<meta property="og:image:width" content="960">');
  html = html.replace(/<meta\b[^>]*property="og:image:height"[^>]*>/i, '<meta property="og:image:height" content="720">');
  html = html.replace(/<link\b[^>]*(?:\brel="canonical"|\bhreflang=)[^>]*>\s*/gi, '');
  html = html.replace('</head>', `<link rel="alternate" hreflang="sl" href="${rakicanReference.routes.sl}"><link rel="alternate" hreflang="en" href="${rakicanReference.routes.en}"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: copy.title, description: copy.description, image: rakicanReference.image, locationCreated: copy.locationValue, dateCreated: '2026', about: { '@type': 'Product', name: 'NORFLAM® W310 NT Deco', url: productRoute } })}</script></head>`);
  return html;
}

function isReferenceDetailRoute(route) {
  return /^\/(?:en\/|hr\/)?portfolio\/[^/]+\/$/.test(route);
}

function referenceGalleryControls(language) {
  const labels = language === 'en'
    ? { previous: 'Previous image', next: 'Next image', gallery: 'Project gallery' }
    : language === 'hr'
      ? { previous: 'Prethodna slika', next: 'Sljedeća slika', gallery: 'Galerija projekta' }
      : { previous: 'Prejšnja slika', next: 'Naslednja slika', gallery: 'Galerija projekta' };
  return { ...labels, html: `<div class="doral-reference-gallery__toolbar"><h2 class="doral-reference-gallery__label">${labels.gallery}</h2><span class="doral-reference-gallery__counter" data-reference-gallery-status aria-live="polite"></span><button type="button" class="doral-reference-gallery__button" data-reference-gallery-previous aria-label="${labels.previous}"><span aria-hidden="true">&#8249;</span></button><button type="button" class="doral-reference-gallery__button" data-reference-gallery-next aria-label="${labels.next}"><span aria-hidden="true">&#8250;</span></button></div>` };
}

function transformReferenceGalleries(detail, language) {
  const galleryPattern = /<(div)\b[^>]*class="[^"]*\belementor-widget-gallery\b[^"]*"[^>]*>/i;
  if (!galleryPattern.test(detail)) return detail;
  const galleryRange = elementRange(detail, galleryPattern);
  const galleryWidget = detail.slice(galleryRange.start, galleryRange.end);
  const galleryItems = Array.from(galleryWidget.matchAll(/<a\b[^>]*class="[^"]*\be-gallery-item\b[^"]*"[^>]*>[\s\S]*?<\/a>/gi));
  if (!galleryItems.length) return detail;

  const beforeGallery = detail.slice(0, galleryRange.start);
  const imageWidgetPattern = /<(div)\b[^>]*class="[^"]*\belementor-widget-image\b[^"]*"[^>]*>/gi;
  const imageWidgets = Array.from(beforeGallery.matchAll(imageWidgetPattern));
  const precedingImage = imageWidgets.at(-1);
  let imageStart;
  let imageRange;
  if (precedingImage) {
    imageStart = precedingImage.index;
    imageRange = elementRange(detail.slice(imageStart), /<(div)\b[^>]*class="[^"]*\belementor-widget-image\b[^"]*"[^>]*>/i);
  } else {
    const afterGallery = detail.slice(galleryRange.end);
    const followingImage = /<(div)\b[^>]*class="[^"]*\belementor-widget-image\b[^"]*"[^>]*>/i.exec(afterGallery);
    if (!followingImage) return detail;
    imageStart = galleryRange.end + followingImage.index;
    imageRange = elementRange(detail.slice(imageStart), /<(div)\b[^>]*class="[^"]*\belementor-widget-image\b[^"]*"[^>]*>/i);
  }
  const imageEnd = imageStart + imageRange.end;
  const imageWidget = detail.slice(imageStart, imageEnd);
  const mainImageTag = imageWidget.match(/<img\b[^>]*>/i)?.[0];
  const mainSource = mainImageTag?.match(/\bsrc="([^"]+)"/i)?.[1];
  if (!mainSource) return detail;

  const projectTitle = detail.match(/<h2\b[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/h2>/i)?.[1].replace(/<[^>]+>/g, '').trim() || '';
  const fallbackAlt = projectTitle || (language === 'en' ? 'Project image' : language === 'hr' ? 'Fotografija projekta' : 'Fotografija projekta');
  const mainAlt = mainImageTag.match(/\balt="([^"]*)"/i)?.[1] || fallbackAlt;
  const mainWidth = mainImageTag.match(/\bwidth="(\d+)"/i)?.[1];
  const mainHeight = mainImageTag.match(/\bheight="(\d+)"/i)?.[1];
  const images = [{ src: mainSource, alt: mainAlt, width: mainWidth, height: mainHeight }];

  for (const match of galleryItems) {
    const item = match[0];
    const src = item.match(/\bhref="([^"]+)"/i)?.[1] || item.match(/\bdata-thumbnail="([^"]+)"/i)?.[1];
    if (!src || images.some(image => image.src === src)) continue;
    images.push({
      src,
      alt: item.match(/\bdata-elementor-lightbox-title="([^"]*)"/i)?.[1] || fallbackAlt,
      width: item.match(/\bdata-width="(\d+)"/i)?.[1],
      height: item.match(/\bdata-height="(\d+)"/i)?.[1],
    });
  }
  if (images.length < 2) return detail;

  const controls = referenceGalleryControls(language);
  const slides = images.map((image, index) => `<figure class="doral-reference-gallery__slide" data-reference-gallery-slide${index ? ' hidden' : ''} aria-label="${index + 1} / ${images.length}"><img src="${image.src}"${image.width ? ` width="${image.width}"` : ''}${image.height ? ` height="${image.height}"` : ''} alt="${image.alt}" loading="${index ? 'lazy' : 'eager'}" decoding="async"></figure>`).join('');
  const gallery = `<section class="doral-reference-gallery" data-reference-gallery role="region" aria-label="${controls.gallery}">${controls.html}<div class="doral-reference-gallery__viewport" data-reference-gallery-viewport tabindex="0">${slides}</div></section>`;
  const replacementStart = Math.min(imageStart, galleryRange.start);
  const replacementEnd = Math.max(imageEnd, galleryRange.end);
  return detail.slice(0, replacementStart) + gallery + detail.slice(replacementEnd);
}

function transformReferenceFacts(detail) {
  return detail.replace(/(<div class="elementor-text-editor elementor-clearfix">)([\s\S]*?)(<\/div>)/gi, (whole, opening, content, closing) => {
    const factPattern = /<p\b[^>]*>\s*<strong\b[^>]*>([\s\S]*?)<\/strong>\s*:?[\s\u00a0]*([\s\S]*?)<\/p>/gi;
    const rows = [];
    const marker = '<!--doral-reference-facts-->';
    let marked = false;
    const remaining = content.replace(factPattern, (paragraph, label, value) => {
      rows.push(`<div><dt>${label.trim().replace(/:\s*$/, '')}</dt><dd>${value.trim().replace(/^:\s*/, '')}</dd></div>`);
      if (marked) return '';
      marked = true;
      return marker;
    });
    if (rows.length < 2) return whole;
    const facts = `<dl class="doral-reference-facts">${rows.join('')}</dl>`;
    return opening + remaining.replace(marker, facts) + closing;
  });
}

function styleReferenceDetailPage(html, route) {
  if (!isReferenceDetailRoute(route)) return html;
  const language = route.startsWith('/hr/') ? 'hr' : route.startsWith('/en/') ? 'en' : 'sl';
  html = html.replace(/<body\b([^>]*)>/i, (body, attributes) => attributes.includes('class="')
    ? body.replace(/class="([^"]*)"/, 'class="$1 doral-reference-page"')
    : `<body${attributes} class="doral-reference-page">`);
  html = html.replace('</body>', '<script src="/reference-gallery.js" defer></script>\n</body>');
  const singlePostPattern = /<(div)\b[^>]*\bdata-elementor-type="single-post"[^>]*>/i;
  if (!singlePostPattern.test(html)) return html;
  const range = elementRange(html, singlePostPattern);
  let detail = html.slice(range.start, range.end);
  detail = transformReferenceFacts(detail);
  detail = transformReferenceGalleries(detail, language);
  return html.slice(0, range.start) + detail + html.slice(range.end);
}

const publicationSectionIds = {
  title: '09b5f83',
  metalBrochures: '6cf0118',
  metalFlyers: '32ab135',
  woodBrochures: '3a0ce60',
  woodFlyers: '168e5a7',
  colourCards: '22b876b',
  stylewood: '6e3cc63',
};

const duplicateEnglishPublicationSectionIds = ['54d9552f', '8703ba', '5a75f671', '4f586952', '2cd48373', '2f949f1d'];

function removePublicationSection(html, id) {
  const pattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${id}"[^>]*>`, 'i');
  return pattern.test(html) ? replaceElement(html, pattern, '') : html;
}

function addSectionAnchor(html, id, anchor) {
  const pattern = new RegExp(`(<section\\b[^>]*\\bdata-id="${id}"[^>]*)>`, 'i');
  return html.replace(pattern, `$1 id="${anchor}">`);
}

function addPublicationSupplement(html, sectionId, card) {
  const pattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${sectionId}"[^>]*>`, 'i');
  if (!pattern.test(html) || html.includes(`data-publication="${card.key}"`)) return html;
  const range = elementRange(html, pattern);
  const section = html.slice(range.start, range.end);
  const addition = `<div class="doral-publication-supplement" data-publication="${card.key}"><a class="doral-publication-supplement__visual" href="${card.pdf}" target="_blank" rel="noopener noreferrer"><img src="${card.image}" alt="${card.alt}" loading="lazy"></a><div><p class="doral-publication-supplement__eyebrow">${card.eyebrow}</p><h3><a href="${card.pdf}" target="_blank" rel="noopener noreferrer">${card.title}</a></h3><p>${card.text}</p><a class="doral-publication-supplement__link" href="${card.pdf}" target="_blank" rel="noopener noreferrer">${card.label}</a></div></div>`;
  const updated = section.slice(0, section.lastIndexOf('</section>')) + addition + '</section>';
  return html.slice(0, range.start) + updated + html.slice(range.end);
}

const generalWoodPublications = [
  { key: 'adler-histo', pdf: '/documents/adler-histo-en.pdf', image: '/media/publications/adler-histo.webp', sl: 'ADLER Histo', en: 'ADLER Histo' },
  { key: 'aquawood-terra', pdf: '/documents/adler-aquawood-terra-en.pdf', image: '/media/publications/adler-aquawood-terra.webp', sl: 'Aquawood Terra', en: 'Aquawood Terra' },
  { key: 'adler-crystalclear', pdf: '/documents/adler-crystalclear-technology-en.pdf', image: '/media/publications/adler-crystalclear-technology.webp', sl: 'ADLER CrystalClear Technology', en: 'ADLER CrystalClear Technology' },
  { key: 'adler-door-coatings', pdf: '/documents/adler-door-coatings-en.pdf', image: '/media/publications/adler-door-coatings.webp', sl: 'ADLER Door Coatings', en: 'ADLER Door Coatings' },
  { key: 'adler-polycolor', pdf: '/documents/adler-polycolor-en.pdf', image: '/media/publications/adler-polycolor.webp', sl: 'ADLER Polycolor', en: 'ADLER Polycolor' },
  { key: 'adler-legno-oils-waxes', pdf: '/documents/adler-legno-oils-waxes-en.pdf', image: '/media/publications/adler-legno-oils-waxes.webp', sl: 'ADLER Legno olja in voski', en: 'ADLER Legno oils and waxes' },
  { key: 'adler-legno-smart-natural', pdf: '/documents/adler-legno-smart-natural-en.pdf', image: '/media/publications/adler-legno-smart-natural.webp', sl: 'ADLER Legno Smart and Natural', en: 'ADLER Legno Smart and Natural' },
];

const featuredWoodPublication = { key: 'adler-maintenance-manual', pdf: '/documents/adler-window-door-maintenance-manual-en.pdf', image: '/media/publications/adler-window-door-maintenance-manual.webp', sl: 'Vzdrževalni priročnik za okna in vrata', en: 'Maintenance manual for windows and doors' };

function addFeaturedWoodPublication(html, card, english) {
  const pattern = /<(div)\b[^>]*\bdata-id="92da757"[^>]*>/i;
  if (!pattern.test(html) || html.includes(`data-publication-featured="${card.key}"`)) return html;
  const range = elementRange(html, pattern);
  let column = html.slice(range.start, range.end);
  const language = english ? 'en' : 'sl';
  const label = english ? 'DOWNLOAD' : 'PRENESI';
  const arrow = '<svg viewBox="0 0 13 20" aria-hidden="true"><polyline points="0.5 19.5 3 19.5 12.5 10 3 0.5"></polyline></svg>';
  const cardHtml = `<article class="doral-publication-card doral-publication-card--featured" data-publication-featured="${card.key}"><a class="doral-publication-card__image" href="${card.pdf}" target="_blank" rel="noopener noreferrer"><img src="${card.image}" width="700" height="900" alt="${card[language]}" loading="lazy" decoding="async"></a><h3><a href="${card.pdf}" target="_blank" rel="noopener noreferrer">${card[language]}</a></h3><div class="button-widget"><div class="button-container"><a class="industrium-button" href="${card.pdf}" target="_blank" rel="noopener noreferrer">${label}${arrow}</a></div></div></article>`;
  column = column
    .replace('elementor-column-wrap">', 'elementor-column-wrap elementor-element-populated">')
    .replace(/(<div class="elementor-widget-wrap">)\s*(<\/div>)/i, `$1${cardHtml}$2`);
  return html.slice(0, range.start) + column + html.slice(range.end);
}

function addPublicationCards(html, sectionId, cards, english, collectionKey = 'adler-general-publications') {
  const pattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${sectionId}"[^>]*>`, 'i');
  if (!pattern.test(html) || html.includes(`data-publication-collection="${collectionKey}"`)) return html;
  const range = elementRange(html, pattern);
  const section = html.slice(range.start, range.end);
  const label = english ? 'DOWNLOAD' : 'PRENESI';
  const language = english ? 'en' : 'sl';
  const arrow = '<svg viewBox="0 0 13 20" aria-hidden="true"><polyline points="0.5 19.5 3 19.5 12.5 10 3 0.5"></polyline></svg>';
  const grid = `<div class="doral-publication-card-grid" data-publication-collection="${collectionKey}">${cards.map((card) => `<article class="doral-publication-card" data-publication="${card.key}"><a class="doral-publication-card__image" href="${card.pdf}" target="_blank" rel="noopener noreferrer"><img src="${card.image}" width="700" height="900" alt="${card[language]}" loading="lazy" decoding="async"></a><h3><a href="${card.pdf}" target="_blank" rel="noopener noreferrer">${card[language]}</a></h3><a class="industrium-button doral-publication-card__button" href="${card.pdf}" target="_blank" rel="noopener noreferrer">${card.label?.[language] ?? label}${arrow}</a></article>`).join('')}</div>`;
  const updated = section.slice(0, section.lastIndexOf('</section>')) + grid + '</section>';
  return html.slice(0, range.start) + updated + html.slice(range.end);
}

function addPublicationBesideInternational(html, card, english) {
  const emptyColumn = /<(div)\b[^>]*\bdata-id="fecb504"[^>]*>/i;
  if (!emptyColumn.test(html) || html.includes('data-publication="akzonobel-aerospace"')) return html;
  const range = elementRange(html, emptyColumn);
  const language = english ? 'en' : 'sl';
  const label = english ? 'VIEW MORE' : 'POGLEJ VEČ';
  const arrow = '<svg viewBox="0 0 13 20" aria-hidden="true"><polyline points="0.5 19.5 3 19.5 12.5 10 3 0.5"></polyline></svg>';
  const column = `<div class="elementor-column elementor-col-25 elementor-inner-column elementor-element elementor-element-1ff761a doral-aerospace-publication-column" data-id="doral-aerospace-publication" data-element_type="column" data-publication="akzonobel-aerospace"><div class="elementor-column-wrap elementor-element-populated"><div class="elementor-widget-wrap"><div class="elementor-element elementor-element-18a49a5 elementor-widget elementor-widget-image" data-id="doral-aerospace-image" data-element_type="widget" data-widget_type="image.default"><div class="elementor-widget-container"><div class="elementor-image"><a href="${card.pdf}" target="_blank" rel="noopener noreferrer"><img decoding="async" width="800" height="800" src="${card.image}" class="attachment-full size-full" alt="${card[language]}" loading="lazy"></a></div></div></div><div class="elementor-element elementor-element-329c586 elementor-widget elementor-widget-heading" data-id="doral-aerospace-heading" data-element_type="widget" data-widget_type="heading.default"><div class="elementor-widget-container"><h2 class="elementor-heading-title elementor-size-default"><a href="${card.pdf}" target="_blank" rel="noopener noreferrer">${card[language]}</a></h2></div></div><div class="elementor-element elementor-element-eee7418 elementor-widget elementor-widget-industrium_button" data-id="doral-aerospace-button" data-element_type="widget" data-widget_type="industrium_button.default"><div class="elementor-widget-container"><div class="button-widget"><div class="button-container"><a class="industrium-button" href="${card.pdf}" target="_blank" rel="noopener noreferrer">${label}${arrow}</a></div></div></div></div></div></div></div>`;
  return html.slice(0, range.start) + column + html.slice(range.end);
}

function addMissingEnglishColourCards(html, slovenianSource) {
  if (!slovenianSource) return html;
  const cards = [
    ['e59c567', 'Barvna karta Pullex lasure', 'Pullex lasures colour chart'],
    ['7317ba7', 'Barvna karta Lignovit Interior', 'Lignovit Interior colour chart'],
  ].map(([id, slovenianTitle, englishTitle]) => {
    const range = elementRange(slovenianSource, new RegExp(`<(div)\\b[^>]*\\bdata-id="${id}"[^>]*>`, 'i'));
    return slovenianSource.slice(range.start, range.end)
      .replace(slovenianTitle, englishTitle)
      .replace(/<br\s*\/?\s*>/gi, '');
  });
  const addition = `<section class="elementor-section elementor-inner-section elementor-section-full_width elementor-section-container-padding-remove elementor-section-height-default doral-publication-parity-additions"><div class="elementor-container elementor-column-gap-extended"><div class="elementor-row">${cards.join('')}<div class="elementor-column elementor-col-25 elementor-inner-column"><div class="elementor-column-wrap"><div class="elementor-widget-wrap"></div></div></div><div class="elementor-column elementor-col-25 elementor-inner-column"><div class="elementor-column-wrap"><div class="elementor-widget-wrap"></div></div></div></div></div></section>`;
  const sectionPattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${publicationSectionIds.colourCards}"[^>]*>`, 'i');
  const range = elementRange(html, sectionPattern);
  const section = html.slice(range.start, range.end);
  const insertAt = section.lastIndexOf('</section>');
  return html.slice(0, range.start) + section.slice(0, insertAt) + addition + section.slice(insertAt) + html.slice(range.end);
}

function publicationOverview(english = false) {
  const routes = english
    ? { wood: publicationRoutes.enWood, metal: publicationRoutes.enMetal }
    : { wood: publicationRoutes.wood, metal: publicationRoutes.metal };
  const arrow = '<svg viewBox="0 0 13 13" aria-hidden="true"><path d="M1 1l10 10M3 11h8V3"></path></svg>';
  const content = english ? {
    aria: 'Choose a coating category', woodEyebrow: 'Coatings for wood', wood: 'Wood', woodText: 'Brochures, product flyers and colour charts for interior and exterior wood protection.',
    metalEyebrow: 'Coatings for metal', metal: 'Metal', metalText: 'Industrial brochures and product flyers for corrosion and passive fire protection of metal.',
    brochures: 'Brochures', flyers: 'Flyers', colours: 'Colour charts', view: 'View all', woodAlt: 'Wooden facade', metalAlt: 'Protective coatings on a metal structure',
  } : {
    aria: 'Izberite vrsto premazov', woodEyebrow: 'Premazi za les', wood: 'Les', woodText: 'Brošure, produktni letaki in barvne karte za notranjo in zunanjo zaščito lesa.',
    metalEyebrow: 'Premazi za kovino', metal: 'Kovina', metalText: 'Industrijske brošure in produktni letaki za protikorozijsko ter protipožarno zaščito kovine.',
    brochures: 'Brošure', flyers: 'Letaki', colours: 'Barvne karte', view: 'Poglej vse', woodAlt: 'Lesena fasada', metalAlt: 'Zaščitni premazi na kovinski konstrukciji',
  };
  return `<section class="doral-publication-overview" aria-label="${content.aria}"><div class="doral-publication-overview__grid">
    <article class="doral-publication-overview__card"><a class="doral-publication-overview__image" href="${routes.wood}"><img src="/wp-content/uploads/2023/04/Slika-lesene-fasade.jpg" width="520" height="350" alt="${content.woodAlt}" loading="lazy"></a><div class="doral-publication-overview__content"><p class="doral-publication-overview__eyebrow">${content.woodEyebrow}</p><h2><a href="${routes.wood}">${content.wood}</a></h2><p>${content.woodText}</p><div class="doral-publication-overview__links"><a href="${routes.wood}#brochures">${content.brochures}</a><a href="${routes.wood}#flyers">${content.flyers}</a><a href="${routes.wood}#colour-charts">${content.colours}</a></div><a class="doral-publication-overview__button" href="${routes.wood}">${content.view}${arrow}</a></div></article>
    <article class="doral-publication-overview__card"><a class="doral-publication-overview__image" href="${routes.metal}"><img src="/wp-content/uploads/2023/04/konstrukciej.jpg" width="520" height="350" alt="${content.metalAlt}" loading="lazy"></a><div class="doral-publication-overview__content"><p class="doral-publication-overview__eyebrow">${content.metalEyebrow}</p><h2><a href="${routes.metal}">${content.metal}</a></h2><p>${content.metalText}</p><div class="doral-publication-overview__links"><a href="${routes.metal}#brochures">${content.brochures}</a><a href="${routes.metal}#flyers">${content.flyers}</a></div><a class="doral-publication-overview__button" href="${routes.metal}">${content.view}${arrow}</a></div></article>
  </div></section>`;
}

export function publicationPage(source, material = 'overview', english = false, slovenianSource = '') {
  let html = source;
  const title = english
    ? (material === 'wood' ? 'Wood – brochures and flyers' : material === 'metal' ? 'Metal – brochures and flyers' : 'Brochures and flyers')
    : (material === 'wood' ? 'Les – brošure in letaki' : material === 'metal' ? 'Kovina – brošure in letaki' : 'Brošure in letaki');
  if (english) for (const id of duplicateEnglishPublicationSectionIds) html = removePublicationSection(html, id);

  const titlePattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${publicationSectionIds.title}"[^>]*>`, 'i');
  const titleRange = elementRange(html, titlePattern);
  const titleSection = html.slice(titleRange.start, titleRange.end).replace(/(<h2 class="elementor-heading-title elementor-size-default">)[\s\S]*?(<\/h2>)/i, `$1${title}$2`);
  html = html.slice(0, titleRange.start) + titleSection + html.slice(titleRange.end);

  if (material === 'overview') {
    html = replaceElement(html, new RegExp(`<(section)\\b[^>]*\\bdata-id="${publicationSectionIds.metalBrochures}"[^>]*>`, 'i'), publicationOverview(english));
    for (const id of [publicationSectionIds.metalFlyers, publicationSectionIds.woodBrochures, publicationSectionIds.woodFlyers, publicationSectionIds.colourCards, publicationSectionIds.stylewood]) html = removePublicationSection(html, id);
  } else {
    const remove = material === 'wood'
      ? [publicationSectionIds.metalBrochures, publicationSectionIds.metalFlyers]
      : [publicationSectionIds.woodBrochures, publicationSectionIds.woodFlyers, publicationSectionIds.colourCards, publicationSectionIds.stylewood];
    for (const id of remove) html = removePublicationSection(html, id);
    const brochureId = material === 'wood' ? publicationSectionIds.woodBrochures : publicationSectionIds.metalBrochures;
    const flyerId = material === 'wood' ? publicationSectionIds.woodFlyers : publicationSectionIds.metalFlyers;
    html = addSectionAnchor(addSectionAnchor(html, brochureId, 'brochures'), flyerId, 'flyers');
    if (material === 'wood') html = addSectionAnchor(addSectionAnchor(html, publicationSectionIds.colourCards, 'colour-charts'), publicationSectionIds.stylewood, 'stylewood');

    if (english && material === 'wood') {
      const flyerPattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${publicationSectionIds.woodFlyers}"[^>]*>`, 'i');
      const flyerRange = elementRange(html, flyerPattern);
      const flyerSection = html.slice(flyerRange.start, flyerRange.end).replace(/(<span class="industrium-heading-content">)[\s\S]*?(<\/span>)/i, '$1Flyers$2');
      html = html.slice(0, flyerRange.start) + flyerSection + html.slice(flyerRange.end);
      html = addMissingEnglishColourCards(html, slovenianSource);
    }

    if (material === 'wood') {
      html = addFeaturedWoodPublication(html, featuredWoodPublication, english);
      html = addPublicationCards(html, brochureId, generalWoodPublications, english);
    }
    if (material === 'metal') {
      html = addPublicationBesideInternational(html, {
        key: 'akzonobel-aerospace', pdf: aerospacePdf, image: '/media/akzonobel-aerospace-q4-2025-thumbnail.png',
        sl: 'AkzoNobel Aerospace Coatings', en: 'AkzoNobel Aerospace Coatings',
      }, english);
    }

  }

  // Imported Elementor headings occasionally contain stacked <br> tags used as
  // manual spacers. They break the card rhythm once cards share a common grid.
  html = html.replace(/(<h([1-6])\b[^>]*class="[^"]*\belementor-heading-title\b[^"]*"[^>]*>)([\s\S]*?)(<\/h\2>)/gi,
    (match, opening, level, content, closing) => `${opening}${content.replace(/(?:\s*<br\s*\/?\s*>\s*)+/gi, ' ')}${closing}`);

  const slRoute = material === 'wood' ? publicationRoutes.wood : material === 'metal' ? publicationRoutes.metal : publicationRoutes.overview;
  const enRoute = material === 'wood' ? publicationRoutes.enWood : material === 'metal' ? publicationRoutes.enMetal : publicationRoutes.enOverview;
  const route = english ? enRoute : slRoute;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title} - DO-RAL d.o.o.</title>`)
    .replace(/<link\b[^>]*(?:hreflang|rel=["']canonical["'])[^>]*>/gi, '')
    .replace('</head>', `<link rel="canonical" href="${route}">\n<link rel="alternate" hreflang="sl" href="${slRoute}">\n<link rel="alternate" hreflang="en" href="${enRoute}">\n</head>`);

  const languageRoute = english ? slRoute : enRoute;
  const languageLabel = english ? 'Slovenščina' : 'English';
  html = html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor) =>
    anchor.includes(languageLabel) && /(?:wpml-ls-native|elementor-icon-list-text)/.test(anchor)
      ? anchor.replace(/href="[^"]*"/i, `href="${languageRoute}"`)
      : anchor);
  return html;
}

function coatingsOverview(language = 'sl') {
  const routes = language === 'sl'
    ? {
        wood: woodCategoryRoutes.sl.root,
        metal: '/kategorija-izdelka/barve-in-premazi-za-kovino/',
        woodBranches: [
          ['Notranji premazi', woodCategoryRoutes.sl.internal],
          ['Zunanji premazi', woodCategoryRoutes.sl.external],
          ['Protipožarna zaščita', woodCategoryRoutes.sl.fire],
        ],
        metalBranches: [
          ['Konstrukcije', '/kategorija-izdelka/barve-in-premazi-za-kovino/konstrukcije/'],
          ['Energetika', '/kategorija-izdelka/barve-in-premazi-za-kovino/energetika/'],
          ['Transport', '/kategorija-izdelka/barve-in-premazi-za-kovino/transport-strojegradnja-rudarstvo/'],
          ['Ladijski program', '/kategorija-izdelka/barve-in-premazi-za-kovino/ladijski-program/'],
          ['Protipožarna zaščita', '/kategorija-izdelka/barve-in-premazi-za-kovino/pasivna-protipozarna-zascita/'],
          ['Letalski program', aviationRoutes.sl],
        ],
      }
    : {
        wood: language === 'hr' ? woodCategoryRoutes.hr.root : woodCategoryRoutes.en.root,
        metal: `/${language}/product-category/paints-and-coatings-for-metal/`,
        woodBranches: [
          [language === 'hr' ? 'Unutarnji premazi' : 'Interior coatings', `/${language}/product-category/paints-and-coatings-for-wood/internal-coatings/`],
          [language === 'hr' ? 'Vanjski premazi' : 'Exterior coatings', `/${language}/product-category/paints-and-coatings-for-wood/external-coatings/`],
          [language === 'hr' ? 'Protupožarna zaštita' : 'Fire protection', `/${language}/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/`],
        ],
        metalBranches: [
          [language === 'hr' ? 'Konstrukcije' : 'Constructions', `/${language}/product-category/paints-and-coatings-for-metal/constructions/`],
          [language === 'hr' ? 'Energetika' : 'Energy', `/${language}/product-category/paints-and-coatings-for-metal/energetics/`],
          ['Transport', `/${language}/product-category/paints-and-coatings-for-metal/transport-mechanical-engineering-mining/`],
          [language === 'hr' ? 'Brodski program' : 'Marine program', `/${language}/product-category/paints-and-coatings-for-metal/ship-program/`],
          [language === 'hr' ? 'Protupožarna zaštita' : 'Fire protection', `/${language}/product-category/paints-and-coatings-for-metal/passive-fire-protection/`],
          [language === 'hr' ? 'Zrakoplovni program' : 'Aviation programs', aviationRoutes[language]],
        ],
      };
  const content = language === 'hr'
    ? {
        aria: 'Odaberite vrstu premaza', woodEyebrow: 'Premazi za drvo', wood: 'Drvo', woodText: 'Premazi i sustavi zaštite za unutarnje i vanjske drvene površine.',
        metalEyebrow: 'Premazi za metal', metal: 'Metal', metalText: 'Industrijski premazi i sustavi zaštite za različite metalne površine.', view: 'Pogledaj sve',
        woodAlt: 'Drvena fasada', metalAlt: 'Zaštitni premazi na metalnoj konstrukciji',
      }
    : language === 'en'
      ? {
          aria: 'Choose a coating category', woodEyebrow: 'Coatings for wood', wood: 'Wood', woodText: 'Coatings and protection systems for interior and exterior wooden surfaces.',
          metalEyebrow: 'Coatings for metal', metal: 'Metal', metalText: 'Industrial coatings and protection systems for a wide range of metal surfaces.', view: 'View all',
          woodAlt: 'Wooden facade', metalAlt: 'Protective coatings on a metal structure',
        }
      : {
          aria: 'Izberite vrsto premazov', woodEyebrow: 'Premazi za les', wood: 'Les', woodText: 'Premazi in zaščitni sistemi za notranje ter zunanje lesene površine.',
          metalEyebrow: 'Premazi za kovino', metal: 'Kovina', metalText: 'Industrijski premazi in zaščitni sistemi za različne kovinske površine.', view: 'Poglej vse',
          woodAlt: 'Lesena fasada', metalAlt: 'Zaščitni premazi na kovinski konstrukciji',
        };
  const arrow = '<svg viewBox="0 0 13 13" aria-hidden="true"><path d="M1 1l10 10M3 11h8V3"></path></svg>';
  const branchLinks = (items) => items.map(([label, href]) => `<a href="${href}">${label}</a>`).join('');
  return `<section class="doral-publication-overview doral-coatings-overview" aria-label="${content.aria}"><div class="doral-publication-overview__grid">
    <article class="doral-publication-overview__card"><a class="doral-publication-overview__image" href="${routes.wood}"><img src="/media/zunanji-premazi.jpg" width="520" height="350" alt="${content.woodAlt}" loading="lazy"></a><div class="doral-publication-overview__content"><p class="doral-publication-overview__eyebrow">${content.woodEyebrow}</p><h2><a href="${routes.wood}">${content.wood}</a></h2><p>${content.woodText}</p><div class="doral-publication-overview__links">${branchLinks(routes.woodBranches)}</div><a class="doral-publication-overview__button" href="${routes.wood}">${content.view}${arrow}</a></div></article>
    <article class="doral-publication-overview__card"><a class="doral-publication-overview__image" href="${routes.metal}"><img src="/media/naftna-industrija.jpg" width="520" height="350" alt="${content.metalAlt}" loading="lazy"></a><div class="doral-publication-overview__content"><p class="doral-publication-overview__eyebrow">${content.metalEyebrow}</p><h2><a href="${routes.metal}">${content.metal}</a></h2><p>${content.metalText}</p><div class="doral-publication-overview__links">${branchLinks(routes.metalBranches)}</div><a class="doral-publication-overview__button" href="${routes.metal}">${content.view}${arrow}</a></div></article>
  </div></section>`;
}

export function coatingsOverviewPage(source, language = 'sl') {
  let html = publicationPage(source, 'overview', language !== 'sl');
  html = replaceElement(html, /<(section)\b[^>]*class="[^"]*\bdoral-publication-overview\b[^"]*"[^>]*>/i, coatingsOverview(language));
  const title = language === 'hr' ? 'Boje i premazi' : language === 'en' ? 'Paints and coatings' : 'Barve in premazi';
  const titlePattern = new RegExp(`<(section)\\b[^>]*\\bdata-id="${publicationSectionIds.title}"[^>]*>`, 'i');
  const titleRange = elementRange(html, titlePattern);
  const titleSection = html.slice(titleRange.start, titleRange.end).replace(/(<h2 class="elementor-heading-title elementor-size-default">)[\s\S]*?(<\/h2>)/i, `$1${title}$2`);
  html = html.slice(0, titleRange.start) + titleSection + html.slice(titleRange.end);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title} - DO-RAL d.o.o.</title>`)
    .replace(/<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="${coatingsOverviewRoutes[language]}">`)
    .replace(/<link rel="alternate" hreflang="sl"[^>]*>/i, `<link rel="alternate" hreflang="sl" href="${coatingsOverviewRoutes.sl}">`)
    .replace(/<link rel="alternate" hreflang="en"[^>]*>/i, `<link rel="alternate" hreflang="en" href="${coatingsOverviewRoutes.en}">`);
  return html.replace('</head>', `<link rel="alternate" hreflang="hr" href="${coatingsOverviewRoutes.hr}">\n</head>`);
}

function updateHomeVideo(html) {
  // Use the same presentation video as the existing Vimeo widget.
  const video = html.match(/<iframe\b[^>]*src="https:\/\/player\.vimeo\.com\/video\/(\d+)\?[^"\n]*?\bh=([\w]+)[^"\n]*"/);
  if (!video) throw new Error('Missing home presentation video');
  const poster = '/media/home-video-poster-zgradba.jpg';
  const resourceHints = `<link rel="preconnect" href="https://player.vimeo.com" crossorigin>\n<link rel="preconnect" href="https://i.vimeocdn.com" crossorigin>\n<link rel="preload" as="image" href="${poster}" fetchpriority="high">\n`;
  const prepared = html
    .replaceAll('/media/home-video-placeholder.svg', poster)
    .replace(`src="${poster}"`, `src="${poster}" fetchpriority="high"`)
    .replace('</head>', resourceHints + '</head>');
  return prepared.replace(/<rs-bgvideo\b[\s\S]*?<\/rs-bgvideo>/, `<rs-bgvideo data-video="w:100%;h:100%;nse:false;l:true;ptimer:false;vfc:true;" data-vimeoid="${video[1]}" data-videoposter="${poster}" data-videoattributes="h=${video[2]}&amp;background=1&amp;autoplay=1&amp;loop=1&amp;muted=1&amp;playsinline=1&amp;autopause=0"></rs-bgvideo>`);
}

export function fireProtectionOverviewRoute(english = false) {
  return english ? '/en/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/' : '/kategorija-izdelka/barve-in-premazi-za-les/protipozarna-lesna-zascita/';
}

export const norflamProductRoutes = {
  sl: '/izdelek/norflam-w310-nt-deco/',
  en: '/en/product/norflam-w310-nt-deco/',
};
export const norflamProductRoute = norflamProductRoutes.sl;

export const fireMaterialRoutes = {
  w313: { sl: '/izdelek/norflam-w313/', en: '/en/product/norflam-w313/' },
  w212: { sl: '/izdelek/norflam-w212/', en: '/en/product/norflam-w212/' },
  w101: { sl: '/izdelek/norflam-w101/', en: '/en/product/norflam-w101/' },
  tp: { sl: '/izdelek/norflam-tp/', en: '/en/product/norflam-tp/' },
  pyrolan: { sl: '/izdelek/adler-pyrolan/', en: '/en/product/adler-pyrolan/' },
};

const fireProtectionProducts = [
  {
    title: 'NORFLAM® W310 (NT Deco)',
    description: {
      sl: 'Transparentna barvna zaščita za notranje in zunanje lesene površine.',
      en: 'Transparent coloured protection for interior and exterior wooden surfaces.',
    },
    href: norflamProductRoutes,
    placements: ['internal', 'external'],
  },
  {
    title: 'NORFLAM® TP',
    description: {
      sl: 'Brezbarvna transparentna zaščita za notranje lesene površine.',
      en: 'Colourless transparent protection for interior wooden surfaces.',
    },
    href: fireMaterialRoutes.tp,
    placements: ['internal'],
  },
  {
    title: 'NORFLAM® W101',
    description: {
      sl: 'Brezbarvna transparentna zaščita za notranje lesene površine.',
      en: 'Colourless transparent protection for interior wooden surfaces.',
    },
    href: fireMaterialRoutes.w101,
    placements: ['internal'],
  },
  {
    title: 'ADLER Pyrolan',
    description: {
      sl: 'Brezborova impregnacija na vodni osnovi za izboljšanje požarne odpornosti lesa.',
      en: 'Water-based, boron-free impregnation for improving the fire behaviour of wood.',
    },
    href: fireMaterialRoutes.pyrolan,
    placements: ['internal'],
  },
  {
    title: 'NORFLAM® W313',
    description: {
      sl: 'Protipožarni premaz za notranje in zunanje površine iz termično modificiranega lesa.',
      en: 'Flame-retardant coating for interior and exterior thermally modified timber surfaces.',
    },
    href: fireMaterialRoutes.w313,
    placements: ['external'],
  },
];

function fireProtectionProductGrid(english, placement) {
  const arrow = '<svg viewBox="0 0 13 13" aria-hidden="true"><path d="M1 1l10 10M3 11h8V3"></path></svg>';
  const language = english ? 'en' : 'sl';
  const label = english ? 'DETAILS' : 'PODROBNOSTI';
  return `<div class="doral-fire-products__grid" aria-label="${english ? 'Fire protection products' : 'Protipožarni premazi'}">
    ${fireProtectionProducts.filter(product => product.placements.includes(placement)).map(product => `<article class="doral-fire-product-card"><h2><a href="${product.href[language]}">${product.title}</a></h2><p>${product.description[language]}</p><a class="doral-fire-product-card__link" href="${product.href[language]}">${label}${arrow}</a></article>`).join('')}
  </div>`;
}

function addHomeFireProtection(html, english) {
  const range = elementRange(html, /<(section)\b[^>]*\bdata-id="291db0c"[^>]*>/i);
  let section = html.slice(range.start, range.end);
  section = section.replace('id="premazi"', 'id="protipozarna-lesna-zascita"').replace('elementor-element-291db0c', 'elementor-element-291db0c doral-home-fire-protection');
  section = section.replace(/data-id="([^"]+)"/g, (_, id) => `data-id="fire-${id}"`);
  section = section.replace(/(<span class="industrium-heading-content">)[\s\S]*?(<\/span>)/, `$1${english ? 'Fire protection<br />for wood' : 'Protipožarna<br />lesna zaščita'}$2`);
  section = replaceElement(section, /<(div)\b[^>]*class="elementor-text-editor elementor-clearfix"[^>]*>/i, `<div class="elementor-text-editor elementor-clearfix"><p>${english ? 'Explore our range of fire protection coatings for interior and exterior wooden surfaces. Choose a coating system suited to your project and the intended use of the wood.' : 'Odkrijte ponudbo protipožarnih premazov za notranje in zunanje lesene površine. Izberite ustrezen sistem zaščite glede na svoj projekt in uporabo lesa.'}</p></div>`);
  section = section.replace(/(<a\b[^>]*class="industrium-button"[^>]*href=")[^"]+("[^>]*>)/, `$1${fireProtectionOverviewRoute(english)}$2`).replace(' target="_blank"', '');
  section = section.replace(/<img\b[^>]*>/, `<img src="/media/treet-wood-up-paris.jpg" width="1200" height="800" alt="${english ? 'Fire-protected timber facade at Wood Up in Paris' : 'Protipožarno zaščitena lesena fasada Wood Up v Parizu'}" loading="lazy">`);
  const internal = elementRange(html, /<(section)\b[^>]*\bdata-id="126b69f"[^>]*>/i);
  return html.slice(0, internal.end) + section + html.slice(internal.end);
}

function enlargeFooterCertifications(html) {
  // Give the badges their own full-width row instead of squeezing four into the contact column.
  const pattern = /<(div)\b[^>]*\bdata-id="dea7624"[^>]*>/i;
  if (!pattern.test(html)) return html;
  const widget = elementRange(html, pattern);
  const content = html.slice(widget.start, widget.end).replace('elementor-element-dea7624', 'elementor-element-dea7624 doral-certifications-widget');
  html = html.slice(0, widget.start) + html.slice(widget.end);
  const row = elementRange(html, /<(div)\b[^>]*\bdata-id="ace95ef"[^>]*>/i);
  return html.slice(0, row.end) + content + html.slice(row.end);
}

function updateFooter(html) {
  html = html.replace(/DO-RAL © \d{4}/g, 'DO-RAL © 2026');
  const sparkContainer = /<(div)\b[^>]*\bdata-id="843555b"[^>]*>/i;
  return sparkContainer.test(html) ? replaceElement(html, sparkContainer, '') : html;
}

function updateMixSystemPage(html) {
  html = replaceElement(html, /<(div)\b[^>]*\bdata-id="1ea6374"[^>]*>/i, '');
  return html.replace(
    /(<section\b[^>]*class=")([^"]*\belementor-element-cfcba0f\b[^"]*)(")/i,
    '$1$2 doral-mix-gallery-centered$3',
  );
}

function updateHomeStatistics(html, english) {
  const statistics = [
    ['e6a3745', 1000, english ? 'Completed<br />projects' : 'Dokončanih<br />projektov'],
    ['c865954', 23, english ? 'Years of<br />tradition' : 'Let<br />tradicije'],
    ['67e9469', 10, english ? 'Team<br />members' : 'Članov<br />ekipe'],
    ['d74df7b', 75000, english ? 'Liters of wood paint<br />sold in 2024' : 'Litrov prodane barve<br />za les v 2024'],
    ['39afb65', 220000, english ? 'Liters of metal paint<br />sold in 2025' : 'Litrov prodane barve<br />za kovino v 2025'],
  ];
  for (const [id, value, title] of statistics) {
    const pattern = new RegExp(`<(div)\\b[^>]*\\bdata-id="${id}"[^>]*>`, 'i');
    const range = elementRange(html, pattern);
    let widget = html.slice(range.start, range.end);
    widget = widget.replace(/data-to-value="\d+"/, `data-to-value="${value}"`);
    widget = widget.replace(/data-delimiter="[^"]*"/, `data-delimiter="${english ? ',' : '.'}"`);
    widget = widget.replace(/(<span\b[^>]*class="elementor-counter-number"[^>]*>)[^<]*/, (_, opening) => opening + value.toLocaleString(english ? 'en-US' : 'sl-SI'));
    widget = widget.replace(/(<div class="elementor-counter-title">)[\s\S]*?(<\/div>)/, (_, opening, closing) => opening + title + closing);
    html = html.slice(0, range.start) + widget + html.slice(range.end);
  }
  return html.replaceAll('650 projektov', '1.000 projektov').replaceAll('650 projects', '1,000 projects')
    .replaceAll('20 let', '23 let').replaceAll('20 years', '23 years')
    .replaceAll('22 let', '23 let').replaceAll('22 years', '23 years');
}

function updateHomePartners(html, english) {
  if (!html.includes('doral-akzonobel-partner')) {
    const description = english
      ? '<b>AkzoNobel Aerospace Coatings</b> is a leading global supplier of high-performance coatings for commercial, military and general aviation. Its certified systems are designed for demanding conditions, long service life and reliable protection of aircraft surfaces.<br /><br />DO-RAL is the official representative of AkzoNobel Aerospace Coatings and provides professional support in selecting the appropriate coating system.'
      : '<b>AkzoNobel Aerospace Coatings</b> je vodilni svetovni ponudnik visokozmogljivih premazov za komercialno, vojaško in splošno letalstvo. Njihovi certificirani sistemi so zasnovani za zahtevne pogoje, dolgo življenjsko dobo in zanesljivo zaščito letalskih površin.<br /><br />DO-RAL je uradni zastopnik za AkzoNobel Aerospace Coatings ter nudi strokovno podporo pri izbiri ustreznega sistema premazov.';
    const slide = `<div class="step-item slider-item doral-akzonobel-partner"><div class="step-content"><div class="step-description"><img decoding="async" src="/media/akzonobel-aerospace-transparent.png" width="1536" height="1024" class="partner-logo" alt="AkzoNobel Aerospace Coatings"><p class="partner-text">${description}</p></div></div></div>`;
    html = html.replace(/(<div\b[^>]*class="[^"]*\bsteps-slider\b[^"]*\bowl-carousel\b[^"]*"[^>]*>)/i, `$1${slide}`);
  }
  return html
    .replace(/<img\b[^>]*src="[^"]*nordtreat[^"]*"[^>]*>/gi, `<img decoding="async" src="/media/treet-logo-transparent.png" width="2897" height="895" class="partner-logo" alt="Treet" loading="lazy">`)
    .replaceAll('NORDTREAT', 'TREET')
    .replaceAll('Nordtreat', 'Treet');
}

export function customizePage(source, route) {
  const croatian = route.startsWith('/hr/');
  const english = route.startsWith('/en/') || croatian;
  let html = addCoatingsOverviewLink(fixCategoryOverviewLinks(addReferenceLinks(addPublicationLinks(addAviationLinks(addFireProtectionLinks(source, english), english), route, english), route, english, croatian)), route);
  if (route === '/kategorija-izdelka/barve-in-premazi-za-kovino/' || route === '/en/product-category/paints-and-coatings-for-metal/' || route === '/hr/product-category/paints-and-coatings-for-metal/') html = addAviationCategoryCard(html, english, croatian);
  if ([woodCategoryRoutes.sl.root, woodCategoryRoutes.en.root, woodCategoryRoutes.hr.root].includes(route)) html = addWoodFireCategoryCard(html, route, english, croatian);
  if (route === publicationRoutes.overview || route === publicationRoutes.enOverview) html = publicationPage(html, 'overview', english);
  if (route === referenceRoutes.sl || route === referenceRoutes.en || route === referenceRoutes.hr) html = splitReferencePage(html, english, croatian);
  if (mixSystemRoutes.has(route)) html = updateMixSystemPage(html);
  html = html.replace('</head>', '<link rel="stylesheet" href="/site-additions.css">\n<link rel="stylesheet" href="/responsive.css">\n</head>');
  html = html.replace('</body>', '<script src="/responsive.js" defer></script>\n</body>');
  html = html.replace('</body>', '<script src="/category-navigation.js" defer></script>\n</body>');
  html = html.replace(/<img\b[^>]*\bsrc=["']\/wp-content\/uploads\/2023\/03\/aaa_2122\.png["'][^>]*>/g, () => `<div class="doral-certifications" aria-label="${croatian ? 'Certifikati bonitetne izvrsnosti' : english ? 'Creditworthiness certificates' : 'Znaki bonitetne odličnosti'}">
    <div class="doral-certification doral-certification-2021"><img src="/wp-content/uploads/2023/03/aaa_2122.png" width="400" height="123" alt="${croatian ? 'AAA srebrna bonitetna izvrsnost 2021' : english ? 'AAA Silver Creditworthiness 2021' : 'AAA srebrna odličnost 2021'}" loading="lazy"></div>
    <div class="doral-certification doral-certification-2022"><img src="/wp-content/uploads/2023/03/aaa_2122.png" width="400" height="123" alt="${croatian ? 'AAA srebrna bonitetna izvrsnost 2022' : english ? 'AAA Silver Creditworthiness 2022' : 'AAA srebrna odličnost 2022'}" loading="lazy"></div>
    <div class="doral-certification doral-certification-2023"><img src="/media/gold-aaa-2023.png" width="200" height="123" alt="${croatian ? 'AAA zlatna bonitetna izvrsnost 2023' : english ? 'AAA Gold Creditworthiness 2023' : 'AAA zlata odličnost 2023'}" loading="lazy"></div>
    <div class="doral-certification doral-certification-2024"><img src="/media/gold-aaa-2024.png" width="200" height="123" alt="${croatian ? 'AAA zlatna bonitetna izvrsnost 2024' : english ? 'AAA Gold Creditworthiness 2024' : 'AAA zlata odličnost 2024'}" loading="lazy"></div>
    <div class="doral-certification doral-certification-2025"><img src="/media/platinum-aaa-2025-v2.png" width="1536" height="1024" alt="${croatian ? 'AAA platinasta bonitetna izvrsnost 2025' : english ? 'AAA Platinum Creditworthiness 2025' : 'AAA platinasta odličnost 2025'}" loading="lazy"></div>
  </div>`);
  html = enlargeFooterCertifications(html);
  html = updateFooter(html);
  html = rakicanReferencePage(html, route);
  html = styleReferenceDetailPage(html, route);
  if (route === '/' || route === '/en/' || route === '/hr/') {
    html = updateHomeVideo(html);
    html = updateHomeStatistics(html, english);
    html = addHomeFireProtection(html, english);
    html = updateHomePartners(html, english);
    const range = elementRange(html, /<(section)\b[^>]*\bdata-id="34074ac"[^>]*>/i);
    let section = html.slice(range.start, range.end);
    const row = elementRange(section, /<(div)\b[^>]*class="elementor-row"[^>]*>/i);
    section = section.slice(0, row.closing) + aerospaceCard(english, croatian) + section.slice(row.closing);
    section = section.replace('elementor-element-34074ac', 'elementor-element-34074ac doral-topics-bottom-row');
    html = html.slice(0, range.start) + section + html.slice(range.end);
    html = html.replace('</body>', '<script src="/home-metal-carousel.js" defer></script>\n</body>');
    html = html.replace('</body>', '<script src="/home-partners-carousel.js" defer></script>\n</body>');
  }
  if (route === '/kontakt/' || route === '/en/contact/' || route === '/hr/contact/') {
    let cards = contactCards;
    if (english) cards = cards.replaceAll('Glavni kontaktni podatki', 'Main contact details').replaceAll('>Kontakt<', '>Contact<').replaceAll('Tukaj smo za vas.', 'We are here for you.').replaceAll('>TELEFON<', '>TELEPHONE<').replaceAll('>DO-RAL TRGOVINA<', '>DO-RAL SHOP<').replaceAll('>MAIL<', '>EMAIL<').replaceAll('>059 335 340<', '>+386 59 335 340<');
    html = replaceElement(html, /<(div)\b[^>]*\bdata-id="5f00e76"[^>]*>/i, cards);
    html = replaceElement(html, /<(div)\b[^>]*\bdata-id="52e4c0f"[^>]*>/i, teamCards(english));
    for (const id of english ? ['779702f'] : ['461a074', '779702f']) {
      html = replaceElement(html, new RegExp(`<(div)\\b[^>]*\\bdata-id="${id}"[^>]*>`, 'i'), '');
    }
  }
  if (!html.includes('class="woocommerce-loop-product__wrapper"')) {
    html = html.replace(/<script>\s*var wrapper = document\.querySelector\('\.woocommerce-loop-product__wrapper'\);[\s\S]*?<\/script>/gi, '');
  }
  html = html.replaceAll('NORDTREAT', 'TREET').replaceAll('Nordtreat', 'Treet').replaceAll('20 let', '23 let').replaceAll('20 years', '23 years').replaceAll('22 let', '23 let').replaceAll('22 years', '23 years');
  html = enhanceInternationalPage(html, route, { croatian });
  if (Object.values(rakicanReference.routes).includes(route)) {
    const language = referenceLanguage(route, english, croatian);
    const description = rakicanReference.copy[language].description;
    html = html.replace(/<meta\b[^>]*name="description"[^>]*>/i, `<meta name="description" content="${description}">`);
    html = html.replace(/<meta\b[^>]*property="og:description"[^>]*>/i, `<meta property="og:description" content="${description}">`);
  }
  return html;
}

export function aviationPage(source, english = false) {
  const title = english ? 'Aviation program' : 'Letalski program';
  const route = english ? aviationRoutes.en : aviationRoutes.sl;
  const copy = english ? {
    eyebrow: 'AkzoNobel Aerospace Coatings',
    storyTitle: 'A story of engineering courage',
    story: 'When Joe Sutter took charge of the 747 development in the mid-1960s, his team faced an unprecedented challenge: create an aircraft that could open long-distance travel to many more people and still serve efficiently as a freighter. Roughly 4,500 engineers listened closely to airlines and created the first wide-body, twin-aisle passenger aircraft. The first 747 flew in 1969. Its robust and adaptable design became a reminder that aviation depends on precision, durable materials and uncompromising protection.',
    partnerTitle: 'Certified coating systems for aviation',
    partner: 'DO-RAL is the official representative for AkzoNobel Aerospace Coatings. We provide qualified coating systems, technical guidance and support in selecting products for demanding aviation applications.',
    catalogTitle: 'AkzoNobel Aerospace qualified products list',
    catalogText: 'Browse the current Q4 2025 catalogue directly on the page or open the PDF in a separate tab.',
    open: 'OPEN CATALOGUE (PDF)', contact: 'SEND AN INQUIRY', iframe: 'AkzoNobel Aerospace Coatings Q4 2025 catalogue',
  } : {
    eyebrow: 'AkzoNobel Aerospace Coatings',
    storyTitle: 'Zgodba inženirskega poguma',
    story: 'Ko je Joe Sutter sredi šestdesetih let prevzel vodenje razvoja letala 747, je njegova ekipa stala pred nalogo brez primere: ustvariti letalo, ki bi medcelinska potovanja približalo širšemu krogu potnikov in hkrati učinkovito služilo kot tovorno letalo. Približno 4.500 inženirjev je prisluhnilo letalskim družbam ter zasnovalo prvi širokotrupni potniški avion z dvema prehodoma. Prvi 747 je poletel leta 1969. Njegova trdna in prilagodljiva zasnova je postala simbol tega, zakaj so v letalstvu natančnost, obstojni materiali in brezkompromisna zaščita odločilni.',
    partnerTitle: 'Certificirani sistemi premazov za letalstvo',
    partner: 'DO-RAL je uradni zastopnik za AkzoNobel Aerospace Coatings. Zagotavljamo kvalificirane sisteme premazov, tehnično svetovanje in pomoč pri izbiri izdelkov za zahtevne letalske aplikacije.',
    catalogTitle: 'Seznam kvalificiranih izdelkov AkzoNobel Aerospace',
    catalogText: 'Aktualni katalog Q4 2025 lahko prelistate neposredno na strani ali ga odprete kot PDF v ločenem zavihku.',
    open: 'ODPRI KATALOG (PDF)', contact: 'POŠLJITE POVPRAŠEVANJE', iframe: 'Katalog AkzoNobel Aerospace Coatings Q4 2025',
  };
  const content = `<main class="doral-aviation-page">
    <section class="doral-aviation-hero" aria-labelledby="doral-aviation-title"><h1 id="doral-aviation-title">${title}</h1></section>
    <div class="doral-aviation-body">
      <section class="doral-aviation-intro" aria-labelledby="doral-aviation-story-title"><p class="doral-aviation-eyebrow">${copy.eyebrow}</p><h2 id="doral-aviation-story-title">${copy.storyTitle}</h2><p>${copy.story}</p></section>
      <section class="doral-aviation-partners" aria-labelledby="doral-aviation-partners-title"><div class="doral-aviation-partner-logo"><img src="/media/akzonobel-aerospace-transparent.png" width="1536" height="1024" alt="AkzoNobel Aerospace Coatings"></div><div><h2 id="doral-aviation-partners-title">${copy.partnerTitle}</h2><p>${copy.partner}</p><a class="doral-norflam-button" href="${english ? '/en/contact/' : '/kontakt/'}">${copy.contact}</a></div></section>
      <section class="doral-aviation-catalogue" aria-labelledby="doral-aviation-catalogue-title"><div class="doral-aviation-catalogue__heading"><div><h2 id="doral-aviation-catalogue-title">${copy.catalogTitle}</h2><p>${copy.catalogText}</p></div><a href="${aerospacePdf}" target="_blank" rel="noopener noreferrer">${copy.open}</a></div><iframe src="${aerospacePdf}#page=1&amp;view=FitH&amp;toolbar=1&amp;navpanes=0" title="${copy.iframe}" loading="lazy"></iframe></section>
    </div>
  </main>`;
  let html = replaceElement(source, /<(div)\b[^>]*\bdata-elementor-type="product-archive"[^>]*>/i, content);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title} – DO-RAL d.o.o.</title>`);
  html = html.replace(/<script\b[^>]*class="yoast-schema-graph"[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => head
    .replace(/<link\b[^>]*\b(?:hreflang|rel="canonical")[^>]*>/gi, '')
    .replace(/<link\b[^>]*type="application\/rss\+xml"[^>]*>/gi, '')
    .replace(/<meta\b[^>]*(?:property="og:[^"]*"|name="description")[^>]*>/gi, '')
    .replace('</head>', `<link rel="canonical" href="${route}">\n<link rel="alternate" hreflang="sl" href="${aviationRoutes.sl}">\n<link rel="alternate" hreflang="en" href="${aviationRoutes.en}">\n<meta property="og:title" content="${title} – DO-RAL d.o.o.">\n<meta property="og:image" content="/media/FIA_SAAB.jpg">\n</head>`));
  html = html.replaceAll(english ? 'Ship program - DO-RAL d.o.o.' : 'Ladijski program - DO-RAL d.o.o.', `${title} – DO-RAL d.o.o.`);
  html = html.replace(/\b(?:current-menu-item|elementor-item-active)\b/g, '').replace(/\s+aria-current="page"/g, '');
  const languageHome = english ? '/' : '/en/';
  const languageRoute = english ? aviationRoutes.sl : aviationRoutes.en;
  html = html.replace(new RegExp(`(<a\\b[^>]*href=")${languageHome}("[^>]*>[\\s\\S]*?<\\/a>)`, 'g'), (match, opening, rest) =>
    /(?:wpml-ls-native|elementor-icon-list-text)/.test(rest) ? opening + languageRoute + rest : match);
  return html;
}

export function fireProtectionOverviewPage(source, english = false) {
  const title = english ? 'Fire protection for wood' : 'Protipožarna lesna zaščita';
  const prefix = english ? '/en/product-category/paints-and-coatings-for-wood/' : '/kategorija-izdelka/barve-in-premazi-za-les/';
  const range = elementRange(source, /<(div)\b[^>]*\bdata-elementor-type="product-archive"[^>]*>/i);
  let archive = source.slice(range.start, range.end).replace('elementor-location-archive', 'elementor-location-archive doral-fire-overview');
  archive = archive.replace(/<h2 class="elementor-heading-title elementor-size-default">[^<]+<\/h2>/, `<h1 class="elementor-heading-title elementor-size-default">${title}</h1>`);
  for (const placement of english ? ['internal-coatings', 'external-coatings'] : ['notranji-premazi', 'zunanji-premazi']) {
    archive = archive.replaceAll(prefix + placement + '/', prefix + placement + (english ? '/fire-protection-for-wood/' : '/protipozarna-lesna-zascita/'));
  }
  archive = archive.replaceAll(english ? 'Internal coatings' : 'Notranji premazi', english ? 'Interior protection' : 'Notranja zaščita')
    .replaceAll(english ? 'External coatings' : 'Zunanji premazi', english ? 'Exterior protection' : 'Zunanja zaščita')
    .replaceAll(' target="_blank"', '');
  archive = archive.replace(/<img\b[^>]*src="[^"]*(?:Slika-notranji-premazi|notranji-premazi)\.jpg"[^>]*>/g, `<img src="/wp-content/uploads/2023/04/notranje_povrsine.jpg" width="520" height="350" alt="${english ? 'Fire-protected interior timber surfaces' : 'Protipožarno zaščitene notranje lesene površine'}" loading="lazy">`);
  archive = archive.replace(/<img\b[^>]*src="[^"]*zunanji-premazi\.jpg"[^>]*>/g, `<img src="/media/treet-wood-up-paris.jpg" width="520" height="350" alt="${english ? 'Fire-protected exterior timber at Wood Up in Paris' : 'Protipožarno zaščiten zunanji les na objektu Wood Up v Parizu'}" loading="lazy">`);
  let html = source.slice(0, range.start) + archive + source.slice(range.end);
  const oldTitle = english ? 'Paints and coatings for wood' : 'Barve in premazi za les';
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title} – DO-RAL d.o.o.</title>`)
    .replaceAll(oldTitle + ' - DO-RAL d.o.o.', title + ' – DO-RAL d.o.o.')
    .replace(/<script\b[^>]*class="yoast-schema-graph"[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => head
    .replace(/<link\b[^>]*\b(?:hreflang|rel="canonical")[^>]*>/gi, '')
    .replace(/<link\b[^>]*type="application\/rss\+xml"[^>]*>/gi, '')
    .replace(/<meta\b[^>]*(?:property="og:[^"]*"|name="description")[^>]*>/gi, '')
    .replace('</head>', `<link rel="canonical" href="${fireProtectionOverviewRoute(english)}">\n<link rel="alternate" hreflang="sl" href="${fireProtectionOverviewRoute()}">\n<link rel="alternate" hreflang="en" href="${fireProtectionOverviewRoute(true)}">\n<meta property="og:title" content="${title} – DO-RAL d.o.o.">\n</head>`));
  const languageHome = english ? '/' : '/en/';
  html = html.replace(new RegExp(`(<a\\b[^>]*href=")${languageHome}("[^>]*>[\\s\\S]*?<\\/a>)`, 'g'), (match, opening, rest) =>
    /(?:wpml-ls-native|elementor-icon-list-text)/.test(rest) ? opening + fireProtectionOverviewRoute(!english) + rest : match);
  return html.replace(/\b(?:current-menu-item|elementor-item-active)\b/g, '').replace(/\s+aria-current="page"/g, '');
}

export function norflamProductPage(source, english = false) {
  const title = 'NORFLAM® W310 (NT Deco)';
  const route = english ? norflamProductRoutes.en : norflamProductRoutes.sl;
  const otherRoute = english ? norflamProductRoutes.sl : norflamProductRoutes.en;
  const categoryRoute = english
    ? '/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/'
    : '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/';
  const brochure = '/documents/NORFLAM-W310-brosura-EN.pdf';
  const technicalSheet = '/documents/NORFLAM-W310-NT-Deco-TDS-v3.0-EN.pdf';
  const copy = english ? {
    breadcrumb: 'Breadcrumb', home: 'Home', wood: 'Paints and coatings for wood', fire: 'Interior fire protection', eyebrow: 'Flame retardant for wood',
    lead: 'Water-borne, bio-based flame retardant for exterior and interior wooden surfaces. It provides fire protection up to class B-s1, d0 while preserving the natural character of wood with a clear or toned semi-translucent finish.',
    fireClass: 'Fire class', consumption: 'Consumption', consumptionValue: '150–350 g/m² depending on the substrate', packaging: 'Packaging', packagingValue: '5–25 l and 300–1000 l IBC', voc: 'VOC', vocValue: '2.5 g/l',
    inquiry: 'SEND AN INQUIRY', brochure: 'Brochure (PDF)', sheet: 'Technical data sheet v3.0 (PDF)', detailsAria: 'Technical details',
    useTitle: 'Uses and substrates', uses: ['Exterior cladding and interior wooden panelling', 'Interior CLT, wood-based panels and glulam', 'Spruce, larch, cedar and Douglas fir', 'Industrial, on-site and off-site application'],
    propertiesTitle: 'Properties', properties: ['Water-borne coating with very low VOC', 'Clear or toned semi-translucent finish', 'UV protection for toned colours', 'EPD, M1, A+, LEED and BREEAM', 'Exterior maintenance interval up to 5–10 years'],
    applicationTitle: 'Application', application: ['Air-mix or airless spray, brush line, flow coating or vacumat', 'Product and air temperature 15–50 °C', 'Relative humidity 20–60%, wood moisture content 5–25%', 'Final drying for 48 hours at 18 °C and 60% relative humidity', 'No thinning and no topcoat'],
    noteTitle: 'Important:', note: 'This product is for professional use. If treated wood is cut, the exposed areas must be treated again, and only stainless-steel fixings may be used in contact with treated wood.',
    meta: 'NORFLAM W310 (NT Deco), a water-borne bio-based flame retardant for exterior and interior wooden surfaces.', og: 'Fire protection up to class B-s1, d0 for cladding, interior panelling and CLT.', contact: '/en/contact/',
  } : {
    breadcrumb: 'Drobtinice', home: 'Domov', wood: 'Barve in premazi za les', fire: 'Notranja protipožarna zaščita', eyebrow: 'Protipožarni premaz za les',
    lead: 'Vodni, biološko osnovan protipožarni premaz za zunanje in notranje lesene površine. Omogoča požarno zaščito do razreda B-s1, d0 ter ohranja naraven videz lesa s prozornim ali toniranim polprosojnim zaključkom.',
    fireClass: 'Požarni razred', consumption: 'Poraba', consumptionValue: '150–350 g/m² glede na podlago', packaging: 'Embalaža', packagingValue: '5–25 l in 300–1000 l IBC', voc: 'VOC', vocValue: '2,5 g/l',
    inquiry: 'POŠLJITE POVPRAŠEVANJE', brochure: 'Brošura (EN, PDF)', sheet: 'Tehnični list v3.0 (EN, PDF)', detailsAria: 'Tehnični podatki',
    useTitle: 'Uporaba in podlage', uses: ['Zunanje fasadne obloge in notranje lesene obloge', 'Notranji CLT, lesne plošče in lepljen les', 'Smreka, macesen, cedra in duglazija', 'Industrijski nanos ter nanos na objektu ali zunaj njega'],
    propertiesTitle: 'Lastnosti', properties: ['Premaz na vodni osnovi z zelo nizko vsebnostjo VOC', 'Prozoren ali toniran polprosojni videz', 'UV-zaščita pri toniranih odtenkih', 'EPD, M1, A+, LEED in BREEAM', 'Vzdrževalni interval zunaj do 5–10 let'],
    applicationTitle: 'Nanos', application: ['Air-mix ali airless brizganje, čopična linija, oblivanje ali vacumat', 'Temperatura izdelka in zraka 15–50 °C', 'Relativna vlažnost 20–60 %, vlažnost lesa 5–25 %', 'Končno sušenje 48 ur pri 18 °C in 60 % relativni vlažnosti', 'Brez redčenja in brez zaključnega premaza'],
    noteTitle: 'Pomembno:', note: 'Izdelek je namenjen profesionalni uporabi. Pri rezanju že obdelanega lesa je treba izpostavljene površine ponovno zaščititi, pritrdilni elementi v stiku z obdelanim lesom pa morajo biti iz nerjavnega jekla.',
    meta: 'NORFLAM W310 (NT Deco), vodni biološko osnovan protipožarni premaz za zunanje in notranje lesene površine.', og: 'Protipožarna zaščita lesa do razreda B-s1, d0 za fasadne obloge, notranje obloge in CLT.', contact: '/kontakt/',
  };
  const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
  const content = `<main class="doral-norflam-page">
    <nav class="doral-norflam-breadcrumb" aria-label="${copy.breadcrumb}"><a href="${english ? '/en/' : '/'}">${copy.home}</a><span>/</span><a href="${english ? '/en/product-category/paints-and-coatings-for-wood/' : '/kategorija-izdelka/barve-in-premazi-za-les/'}">${copy.wood}</a><span>/</span><a href="${categoryRoute}">${copy.fire}</a><span>/</span><span aria-current="page">${title}</span></nav>
    <section class="doral-norflam-product" aria-labelledby="doral-norflam-title">
      <div class="doral-norflam-product__visual doral-norflam-product__visual--package doral-norflam-product__visual--white-product"><img src="/media/norflam-w310-package-white.png" width="1254" height="1254" alt="${english ? 'NORFLAM W310 packaging' : 'Embalaža NORFLAM W310'}"></div>
      <div class="doral-norflam-product__content">
        <p class="doral-norflam-product__eyebrow">${copy.eyebrow}</p>
        <h1 id="doral-norflam-title">${title}</h1>
        <p class="doral-norflam-product__lead">${copy.lead}</p>
        <dl class="doral-norflam-facts">
          <div><dt>${copy.fireClass}</dt><dd>${english ? 'up to ' : 'do '}B-s1, d0</dd></div>
          <div><dt>${copy.consumption}</dt><dd>${copy.consumptionValue}</dd></div>
          <div><dt>${copy.packaging}</dt><dd>${copy.packagingValue}</dd></div>
          <div><dt>${copy.voc}</dt><dd>${copy.vocValue}</dd></div>
        </dl>
        <div class="doral-norflam-actions"><a class="doral-norflam-button" href="${copy.contact}">${copy.inquiry}</a><a href="${brochure}" target="_blank" rel="noopener noreferrer">${copy.brochure}</a><a href="${technicalSheet}" target="_blank" rel="noopener noreferrer">${copy.sheet}</a><a href="https://www.treet.solutions/" target="_blank" rel="noopener noreferrer">TREET</a></div>
      </div>
    </section>
    <section class="doral-norflam-details" aria-label="${copy.detailsAria}">
      <article><h2>${copy.useTitle}</h2>${list(copy.uses)}</article>
      <article><h2>${copy.propertiesTitle}</h2>${list(copy.properties)}</article>
      <article><h2>${copy.applicationTitle}</h2>${list(copy.application)}</article>
    </section>
    <aside class="doral-norflam-note"><strong>${copy.noteTitle}</strong> ${copy.note}</aside>
  </main>`;
  let html = replaceElement(source, /<(div)\b[^>]*\bdata-elementor-type="product"[^>]*>/i, content);
  html = html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => head
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title} – DO-RAL d.o.o.</title>`)
    .replace(/<link\b[^>]*\b(?:hreflang|rel="canonical")[^>]*>/gi, '')
    .replace(/<link\b[^>]*type="application\/rss\+xml"[^>]*>/gi, '')
    .replace(/<meta\b[^>]*(?:property="og:[^"]*"|name="description")[^>]*>/gi, '')
    .replace('</head>', `<link rel="canonical" href="${route}">
<link rel="alternate" hreflang="sl" href="${norflamProductRoutes.sl}">
<link rel="alternate" hreflang="en" href="${norflamProductRoutes.en}">
<meta name="description" content="${copy.meta}">
<meta property="og:title" content="${title} – DO-RAL d.o.o.">
<meta property="og:description" content="${copy.og}">
<meta property="og:image" content="/media/norflam-w310-package-white.png">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: title, description: copy.meta, image: '/media/norflam-w310-package-white.png', brand: { '@type': 'Brand', name: 'NORFLAM' }, url: route })}</script>
</head>`));
  html = html.replaceAll('Poliuretanski beli temeljni lak PGFO456', title)
    .replaceAll('Polyurethane white base PGFO456', title)
    .replaceAll('/izdelek/poliuretanski-beli-temeljni-lak-pgfo456/', route)
    .replaceAll('/en/product/polyurethane-white-primer-pgfo456/', route)
    .replace(/\b(?:current-menu-item|elementor-item-active)\b/g, '')
    .replace(/\s+aria-current="page"/g, '');
  const languageHome = english ? '/' : '/en/';
  html = html.replace(new RegExp(`(<a\\b[^>]*href=")${languageHome}("[^>]*>[\\s\\S]*?<\\/a>)`, 'g'), (match, opening, rest) =>
    /(?:wpml-ls-native|elementor-icon-list-text)/.test(rest) ? opening + otherRoute + rest : match);
  return html;
}

export function fireMaterialProductPage(source, key, english = false) {
  const language = english ? 'en' : 'sl';
  const products = {
    w313: {
      title: 'NORFLAM® W313', brand: 'Treet', image: '/media/norflam-w313-package.png', brochure: '/documents/NORFLAM-timber-facades-interiors-brochure-EN-2025.pdf', routes: fireMaterialRoutes.w313,
      category: { sl: '/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/protipozarna-lesna-zascita/', en: '/en/product-category/paints-and-coatings-for-wood/external-coatings/fire-protection-for-wood/' },
      sl: { eyebrow: 'Protipožarni premaz za termično modificiran les', lead: 'Biološko osnovan protipožarni premaz za notranje in zunanje površine iz termično modificirane smreke in bora. Ohranja naraven videz lesa s prozornim ali toniranim zaključkom.', use: 'Notranje in zunanje obloge, paneli in letvice', substrate: 'Termično modificirana smreka in bor', performance: 'D-s1, d0 po EN 13501-1', features: ['enokomponentni sistem na vodni osnovi', 'za notranjo in zunanjo uporabo', 'prozoren ali toniran videz', 'primerno za projekte LEED in BREEAM'], note: 'Končni požarni razred je odvisen od podlage, porabe in potrjenega sistema nanosa.' },
      en: { eyebrow: 'Flame retardant for thermally modified timber', lead: 'Bio-based flame-retardant coating for interior and exterior surfaces made of thermally modified spruce and pine. It preserves the natural appearance of wood with a clear or toned finish.', use: 'Interior and exterior cladding, panelling and slats', substrate: 'Thermally modified spruce and pine', performance: 'D-s1, d0 according to EN 13501-1', features: ['one-component, water-borne system', 'for interior and exterior use', 'clear or toned appearance', 'suitable for LEED and BREEAM projects'], note: 'The final fire classification depends on the substrate, application rate and the approved coating system.' },
    },
    w212: {
      title: 'NORFLAM® W212', brand: 'Treet', image: '/media/norflam-w212-package.png', routes: fireMaterialRoutes.w212,
      category: { sl: '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/', en: '/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/' },
      sl: {
        eyebrow: 'Protipožarni sistem za notranje lesene površine',
        lead: 'NORFLAM® W212 je prozoren oziroma polprosojno toniran protipožarni sistem na vodni osnovi za notranje lesene obloge in lesne plošče. Površinsko impregnira les, ohrani vidno strukturo podlage ter lahko v potrjenem sistemu doseže požarni razred B-s1, d0.',
        facts: [
          ['Požarni razred', 'B-s1, d0 v potrjenem sistemu'],
          ['Uporaba', 'Notranje lesene površine'],
          ['Videz', 'Prozoren ali polprosojno toniran'],
          ['Sistem', 'Temeljni in zaključni premaz'],
        ],
        sections: [
          { title: 'Namen uporabe', items: ['stenske in stropne obloge v notranjih prostorih', 'vezane plošče, OSB, MDF in drugi lesni materiali', 'masivni les ter notranji leseni paneli', 'profesionalna protipožarna obdelava vidnih lesenih površin'] },
          { title: 'Lastnosti', items: ['Euroclass B-s1, d0 po EN 13501-1 v certificirani izvedbi', 'premaz na vodni osnovi z nizko vsebnostjo VOC', 'prozoren ali polprosojno toniran zaključek', 'ohranjena vidna tekstura lesa', 'primerno za širok nabor lesnih vrst in plošč'] },
          { title: 'Nanos in dokumentacija', items: ['temeljni in zaključni premaz se uporabljata kot potrjena celota', 'količina, število obdelanih strani in način vgradnje morajo slediti certifikatu', 'dodatni nepotrjeni zaključni premazi niso dovoljeni', 'za končno specifikacijo preverite aktualni tehnični list sistema'] },
        ],
        note: 'Požarni razred velja samo za preizkušen sistem. Podlaga, gostota in debelina lesa, poraba, število obdelanih strani ter način vgradnje morajo ustrezati klasifikacijskemu poročilu.',
      },
      en: {
        eyebrow: 'Fire-retardant system for interior wood surfaces',
        lead: 'NORFLAM® W212 is a clear or translucent, water-borne fire-retardant system for interior timber linings and wood-based panels. It impregnates the surface, keeps the wood texture visible and can achieve Euroclass B-s1, d0 as part of an approved system.',
        facts: [
          ['Fire class', 'B-s1, d0 in an approved system'],
          ['Use', 'Interior wooden surfaces'],
          ['Appearance', 'Clear or translucent toned'],
          ['System', 'Primer and topcoat'],
        ],
        sections: [
          { title: 'Intended use', items: ['interior wall and ceiling linings', 'plywood, OSB, MDF and other wood-based panels', 'solid wood and interior timber panels', 'professional fire protection of visible wood surfaces'] },
          { title: 'Properties', items: ['Euroclass B-s1, d0 according to EN 13501-1 in a certified build-up', 'water-borne, low-VOC formulation', 'clear or translucent toned finish', 'keeps the natural texture of wood visible', 'suitable for a broad range of wood species and panel products'] },
          { title: 'Application and documentation', items: ['primer and topcoat must be used as the approved system', 'application rate, treated sides and installation must follow the certificate', 'unapproved additional topcoats must not be applied', 'check the current system data sheet before final specification'] },
        ],
        note: 'The fire classification applies only to the tested system. Substrate, density and thickness, application rate, treated sides and installation must comply with the classification report.',
      },
    },
    tp: {
      title: 'NORFLAM® TP', brand: 'Treet', image: '/media/treet-logo-transparent.png', technicalSheet: '/documents/NORFLAM-TP-TDS-v6.1-EN.pdf', routes: fireMaterialRoutes.tp,
      category: { sl: '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/', en: '/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/' },
      sl: {
        eyebrow: 'Protipožarna zaščita za notranje lesene površine',
        lead: 'NORFLAM® TP je brezbarvna transparentna zaščita za notranjo protipožarno zaščito lesa.',
        facts: [['Uporaba', 'Notranje lesene površine'], ['Videz', 'Brezbarven in transparenten'], ['Proizvajalec', 'Treet'], ['Dokumentacija', 'Tehnični list v angleščini']],
        sections: [
          { title: 'Namen uporabe', items: ['notranje lesene površine', 'protipožarna lesna zaščita'] },
          { title: 'Videz', items: ['brezbarvna zaščita', 'transparenten zaključek'] },
          { title: 'Dokumentacija', items: ['aktualni tehnični list je dostopen pri materialu', 'pogoje uporabe in sestavo sistema preverite v tehničnem listu'] },
        ],
        note: 'Pri specifikaciji in nanosu upoštevajte aktualni tehnični list proizvajalca.',
      },
      en: {
        eyebrow: 'Fire protection for interior wooden surfaces',
        lead: 'NORFLAM® TP is a colourless transparent protection for interior fire protection of wood.',
        facts: [['Use', 'Interior wooden surfaces'], ['Appearance', 'Colourless and transparent'], ['Manufacturer', 'Treet'], ['Documentation', 'Technical data sheet in English']],
        sections: [
          { title: 'Intended use', items: ['interior wooden surfaces', 'fire protection for wood'] },
          { title: 'Appearance', items: ['colourless protection', 'transparent finish'] },
          { title: 'Documentation', items: ['the current technical data sheet is available with this material', 'check the data sheet for application conditions and system build-up'] },
        ],
        note: 'Follow the manufacturer’s current technical data sheet when specifying and applying the product.',
      },
    },
    w101: {
      title: 'NORFLAM® W101', brand: 'Treet', image: '/media/norflam-w101-package-white.png', whiteProduct: true, technicalSheet: '/documents/NORFLAM-W101-TDS-v2.1-EN.pdf', brochure: '/documents/NORFLAM-W101-brochure-EN.pdf', routes: fireMaterialRoutes.w101,
      category: { sl: '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/', en: '/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/' },
      sl: {
        eyebrow: 'Protipožarna zaščita za notranje lesene površine',
        lead: 'NORFLAM® W101 je brezbarvna transparentna zaščita za notranjo protipožarno zaščito lesa.',
        facts: [['Uporaba', 'Notranje lesene površine'], ['Videz', 'Brezbarven in transparenten'], ['Proizvajalec', 'Treet'], ['Dokumentacija', 'Tehnični list v angleščini']],
        sections: [
          { title: 'Namen uporabe', items: ['notranje lesene površine', 'protipožarna lesna zaščita'] },
          { title: 'Videz', items: ['brezbarvna zaščita', 'transparenten zaključek'] },
          { title: 'Dokumentacija', items: ['aktualni tehnični list je dostopen pri materialu', 'pogoje uporabe in sestavo sistema preverite v tehničnem listu'] },
        ],
        note: 'Pri specifikaciji in nanosu upoštevajte aktualni tehnični list proizvajalca.',
      },
      en: {
        eyebrow: 'Fire protection for interior wooden surfaces',
        lead: 'NORFLAM® W101 is a colourless transparent protection for interior fire protection of wood.',
        facts: [['Use', 'Interior wooden surfaces'], ['Appearance', 'Colourless and transparent'], ['Manufacturer', 'Treet'], ['Documentation', 'Technical data sheet in English']],
        sections: [
          { title: 'Intended use', items: ['interior wooden surfaces', 'fire protection for wood'] },
          { title: 'Appearance', items: ['colourless protection', 'transparent finish'] },
          { title: 'Documentation', items: ['the current technical data sheet is available with this material', 'check the data sheet for application conditions and system build-up'] },
        ],
        note: 'Follow the manufacturer’s current technical data sheet when specifying and applying the product.',
      },
    },
    pyrolan: {
      title: 'ADLER Pyrolan', brand: 'ADLER', image: '/media/adler-pyrolan-expand-top-white.png', whiteProduct: true, routes: fireMaterialRoutes.pyrolan,
      actionLayout: 'grid',
      website: { href: 'https://www.adler-coatings.com/products/special-coating/fire-resistant-coatings~c759', sl: 'ADLER – protipožarni premazi', en: 'ADLER – fire-resistant coatings' },
      documents: [
        { href: '/documents/ADLER-Pyrolan-Expand-Base-D-5393-TDS-EN.pdf', sl: 'Tehnični list Pyrolan Expand Base D 5393 (EN, PDF)', en: 'Pyrolan Expand Base D 5393 technical data sheet (PDF)' },
        { href: '/documents/ADLER-Pyrolan-Expand-Top-5394-TDS-EN.pdf', sl: 'Tehnični list Pyrolan Expand Top 5394 (EN, PDF)', en: 'Pyrolan Expand Top 5394 technical data sheet (PDF)' },
      ],
      category: { sl: '/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/', en: '/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/' },
      sl: {
        eyebrow: 'Protipožarni sistemi za les',
        lead: 'ADLER Pyrolan združuje protipožarne sisteme na vodni osnovi za izboljšanje odziva lesa in lesnih materialov na ogenj. Pyrolan Ionic prodre globoko v les z vakuumsko-tlačno impregnacijo, Pyrolan Expand pa se ob požaru razširi v toplotno izolacijsko zaščitno plast.',
        facts: [
          ['Požarni razred', 'do B-s1, d0 v potrjenem sistemu'],
          ['Sistemi', 'Ionic KDI in Expand'],
          ['Uporaba', 'Notranjost in potrjene zaščitene površine'],
          ['Osnova', 'Vodni sistemi'],
        ],
        sections: [
          { title: 'Namen uporabe', items: ['stenske in stropne obloge ter ostrešja', 'masivni les in lesne plošče v potrjenih sestavah', 'notranji javni, poslovni in stanovanjski objekti', 'zaščitene zunanje površine samo po predhodni tehnični potrditvi'] },
          { title: 'Lastnosti', items: ['Pyrolan Ionic je brezborova impregnacija na osnovi organskih fosforjevih spojin', 'Pyrolan Expand tvori toplotno izolacijsko penasto plast', 'na voljo so prozorni, tonirani in prekrivni sistemi', 'sistemi so na vodni osnovi in namenjeni profesionalni uporabi', 'naraven videz lesa se lahko v prozorni izvedbi večinoma ohrani'] },
          { title: 'Nanos in dokumentacija', items: ['Ionic Base KDI se nanaša z vakuumsko-tlačnim postopkom', 'Expand Base L ali D se nanaša z airless brizganjem oziroma čopičem', 'uporabiti je treba pripadajoči potrjeni zaključni premaz', 'temperatura izdelka, podlage in prostora mora biti najmanj 15 °C', 'končno sestavo določata tehnični list in klasifikacijsko poročilo'] },
        ],
        note: 'Razred B-s1, d0 ni lastnost posameznega premaza brez pogojev. Velja za preizkušeno kombinacijo podlage, količine nanosa, načina obdelave in zaključnega sistema.',
      },
      en: {
        eyebrow: 'Fire-protection systems for wood',
        lead: 'ADLER Pyrolan combines water-borne systems that improve the reaction to fire of timber and wood-based materials. Pyrolan Ionic penetrates deeply by vacuum-pressure impregnation, while Pyrolan Expand forms a heat-insulating protective layer when exposed to fire.',
        facts: [
          ['Fire class', 'up to B-s1, d0 in an approved system'],
          ['Systems', 'Ionic KDI and Expand'],
          ['Use', 'Interior and approved protected surfaces'],
          ['Base', 'Water-borne systems'],
        ],
        sections: [
          { title: 'Intended use', items: ['wall and ceiling linings and roof structures', 'solid timber and wood-based panels in approved build-ups', 'interior public, commercial and residential buildings', 'protected exterior surfaces only after technical approval'] },
          { title: 'Properties', items: ['Pyrolan Ionic is a boron-free impregnation based on organic phosphorus compounds', 'Pyrolan Expand forms a heat-insulating foam layer', 'clear, toned and opaque systems are available', 'water-borne systems for professional application', 'clear versions can largely preserve the natural appearance of wood'] },
          { title: 'Application and documentation', items: ['Ionic Base KDI is applied by vacuum-pressure impregnation', 'Expand Base L or D is applied by airless spray or brush', 'the corresponding approved topcoat must be used', 'product, substrate and room temperature must be at least 15 °C', 'the final build-up is defined by the data sheet and classification report'] },
        ],
        note: 'Class B-s1, d0 is not an unconditional property of a single coating. It applies to the tested combination of substrate, application rate, treatment method and finishing system.',
      },
    },
  };
  const product = products[key];
  if (!product) throw new Error(`Unknown fire-protection product: ${key}`);
  const copy = product[language];
  const route = product.routes[language];
  const otherRoute = product.routes[english ? 'sl' : 'en'];
  const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
  const facts = copy.facts ?? [[english ? 'Use' : 'Uporaba', copy.use], [english ? 'Substrate' : 'Podlaga', copy.substrate], [english ? 'Fire performance' : 'Požarna učinkovitost', copy.performance], [english ? 'Manufacturer' : 'Proizvajalec', product.brand]];
  const sections = copy.sections ?? [
    { title: english ? 'Key properties' : 'Glavne lastnosti', items: copy.features },
    { title: english ? 'Intended use' : 'Namen uporabe', items: [copy.use, copy.substrate] },
    { title: english ? 'Application and documentation' : 'Nanos in dokumentacija', items: [copy.note] },
  ];
  const content = `<main class="doral-norflam-page"><nav class="doral-norflam-breadcrumb" aria-label="${english ? 'Breadcrumb' : 'Drobtinice'}"><a href="${english ? '/en/' : '/'}">${english ? 'Home' : 'Domov'}</a><span>/</span><a href="${product.category[language]}">${english ? 'Fire protection for wood' : 'Protipožarna lesna zaščita'}</a><span>/</span><span aria-current="page">${product.title}</span></nav><section class="doral-norflam-product" aria-labelledby="doral-fire-material-title"><div class="doral-norflam-product__visual"><img src="${product.image}" alt="${product.title}"></div><div class="doral-norflam-product__content"><p class="doral-norflam-product__eyebrow">${copy.eyebrow}</p><h1 id="doral-fire-material-title">${product.title}</h1><p class="doral-norflam-product__lead">${copy.lead}</p><dl class="doral-norflam-facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl><div class="doral-norflam-actions${product.actionLayout === 'grid' ? ' doral-norflam-actions--grid' : ''}"><a class="doral-norflam-button" href="${english ? '/en/contact/' : '/kontakt/'}">${english ? 'SEND AN INQUIRY' : 'POŠLJITE POVPRAŠEVANJE'}</a></div></div></section><section class="doral-norflam-details" aria-label="${english ? 'Product details' : 'Podrobnosti izdelka'}">${sections.map(section => `<article><h2>${section.title}</h2>${list(section.items)}</article>`).join('')}</section><aside class="doral-norflam-note"><strong>${english ? 'Important:' : 'Pomembno:'}</strong> ${copy.note}</aside></main>`;
  let productContent = content.replace('class="doral-norflam-product__visual"', 'class="doral-norflam-product__visual doral-norflam-product__visual--package"');
  if (product.whiteProduct) productContent = productContent.replace('doral-norflam-product__visual--package', 'doral-norflam-product__visual--package doral-norflam-product__visual--white-product');
  if (product.brochure || product.technicalSheet || product.documents?.length || product.website || product.brand === 'Treet') {
    const inquiry = `<a class="doral-norflam-button" href="${english ? '/en/contact/' : '/kontakt/'}">${english ? 'SEND AN INQUIRY' : 'POŠLJITE POVPRAŠEVANJE'}</a>`;
    const brochure = product.brochure ? `<a href="${product.brochure}" target="_blank" rel="noopener noreferrer">${english ? 'Brochure (PDF)' : 'Brošura (EN, PDF)'}</a>` : '';
    const technicalSheet = product.technicalSheet ? `<a href="${product.technicalSheet}" target="_blank" rel="noopener noreferrer">${english ? 'Technical data sheet (PDF)' : 'Tehnični list (EN, PDF)'}</a>` : '';
    const documents = (product.documents ?? []).map(document => `<a href="${document.href}" target="_blank" rel="noopener noreferrer">${document[language]}</a>`).join('');
    const website = product.website
      ? `<a class="doral-norflam-actions__website" href="${product.website.href}" target="_blank" rel="noopener noreferrer">${product.website[language]}</a>`
      : product.brand === 'Treet' ? '<a href="https://www.treet.solutions/" target="_blank" rel="noopener noreferrer">TREET</a>' : '';
    productContent = productContent.replace(inquiry, inquiry + brochure + technicalSheet + documents + website);
  }
  let html = replaceElement(source, /<(div)\b[^>]*\bdata-elementor-type="product"[^>]*>/i, productContent);
  html = html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => head.replace(/<title>[\s\S]*?<\/title>/i, `<title>${product.title} – DO-RAL d.o.o.</title>`).replace(/<link\b[^>]*\b(?:hreflang|rel="canonical")[^>]*>/gi, '').replace(/<meta\b[^>]*(?:property="og:[^"]*"|name="description")[^>]*>/gi, '').replace('</head>', `<link rel="canonical" href="${route}"><link rel="alternate" hreflang="sl" href="${product.routes.sl}"><link rel="alternate" hreflang="en" href="${product.routes.en}"><meta name="description" content="${copy.lead}"><meta property="og:title" content="${product.title} – DO-RAL d.o.o."><meta property="og:image" content="${product.image}"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: product.title, description: copy.lead, image: product.image, brand: { '@type': 'Brand', name: product.brand }, url: route })}</script></head>`));
  html = html.replaceAll('Poliuretanski beli temeljni lak PGFO456', product.title).replaceAll('Polyurethane white base PGFO456', product.title).replaceAll('/izdelek/poliuretanski-beli-temeljni-lak-pgfo456/', route).replaceAll('/en/product/polyurethane-white-primer-pgfo456/', route).replace(/\b(?:current-menu-item|elementor-item-active)\b/g, '').replace(/\s+aria-current="page"/g, '');
  const languageHome = english ? '/' : '/en/';
  return html.replace(new RegExp(`(<a\\b[^>]*href=")${languageHome}("[^>]*>[\\s\\S]*?<\\/a>)`, 'g'), (match, opening, rest) => /(?:wpml-ls-native|elementor-icon-list-text)/.test(rest) ? opening + otherRoute + rest : match);
}

export function fireProtectionPage(source, placement, english) {
  const internal = placement === 'notranji-premazi' || placement === 'internal-coatings';
  const title = english ? 'Fire protection for wood' : 'Protipožarna lesna zaščita';
  const use = english ? (internal ? 'Interior coatings' : 'Exterior coatings') : (internal ? 'Notranji premazi' : 'Zunanji premazi');
  const slRoute = `/kategorija-izdelka/barve-in-premazi-za-les/${internal ? 'notranji-premazi' : 'zunanji-premazi'}/protipozarna-lesna-zascita/`;
  const enRoute = `/en/product-category/paints-and-coatings-for-wood/${internal ? 'internal-coatings' : 'external-coatings'}/fire-protection-for-wood/`;
  const route = english ? enRoute : slRoute;
  const internalCopy = english ? {
    paragraph: 'Choose from transparent coatings and impregnation systems for professional fire protection of interior wooden surfaces. The range includes NORFLAM® W310, NORFLAM® TP, NORFLAM® W101 and ADLER Pyrolan.',
    heading: 'Key properties',
    items: ['fire performance up to B-s1, d0 according to EN 13501-1', 'for spruce, larch, cedar, Douglas fir and interior CLT', 'very low VOC and water-borne formulation', 'suitable for industrial, on-site and off-site treatment'],
    products: 'Products',
  } : {
    paragraph: 'Za profesionalno protipožarno zaščito notranjih lesenih površin izberite med prozornimi premazi in impregnacijskimi sistemi. Ponudba vključuje NORFLAM® W310, NORFLAM® TP, NORFLAM® W101 in ADLER Pyrolan.',
    heading: 'Glavne lastnosti',
    items: ['požarni razred do B-s1, d0 po EN 13501-1', 'za smreko, macesen, cedro, duglazijo in notranji CLT', 'zelo nizka vsebnost VOC in premaz na vodni osnovi', 'za industrijski nanos ter nanos na objektu ali zunaj njega'],
    products: 'Produkti',
  };
  const externalCopy = english ? {
    paragraph: 'Exterior fire protection must combine documented fire performance with resistance to weathering. NORFLAM® W310 is intended for solid-wood cladding and panelling, while NORFLAM® W313 is formulated for thermally modified timber used indoors or outdoors.',
    heading: 'Selection guide',
    items: ['NORFLAM® W310 for spruce, larch, cedar and Douglas fir', 'W310 for exterior and interior cladding, panelling and slats', 'NORFLAM® W313 for thermally modified spruce and pine', 'W313 for interior and exterior cladding, panelling and slats'],
    products: 'Products',
  } : {
    paragraph: 'Zunanja protipožarna zaščita mora združevati dokazano požarno učinkovitost in odpornost proti vremenskim vplivom. NORFLAM® W310 je namenjen oblogam in panelom iz masivnega lesa, NORFLAM® W313 pa termično modificiranemu lesu za notranjo ali zunanjo uporabo.',
    heading: 'Vodnik za izbiro',
    items: ['NORFLAM® W310 za smreko, macesen, cedro in duglazijo', 'W310 za zunanje in notranje obloge, panele ter letvice', 'NORFLAM® W313 za termično modificirano smreko in bor', 'W313 za notranje in zunanje obloge, panele ter letvice'],
    products: 'Produkti',
  };
  const pageCopy = internal ? internalCopy : externalCopy;
  const body = `<div class="doral-fire-protection-columns">
      <div><h2>${use}</h2><p>${pageCopy.paragraph}</p></div>
      <div><h2>${pageCopy.heading}</h2><ul>${pageCopy.items.map(item => `<li>${item}</li>`).join('')}</ul></div>
    </div><div class="doral-fire-protection-product-list"><h2>${pageCopy.products}</h2>${fireProtectionProductGrid(english, internal ? 'internal' : 'external')}<div class="doral-fire-protection-brand-link"><a class="doral-norflam-button" href="https://www.treet.solutions/" target="_blank" rel="noopener noreferrer">${english ? 'OFFICIAL TREET WEBSITE' : 'URADNA SPLETNA STRAN TREET'}</a></div></div>`;
  const content = `<main class="doral-fire-protection-page doral-fire-protection-page--${internal ? 'internal' : 'external'}">
    <section class="doral-fire-protection-hero" aria-labelledby="doral-fire-protection-title"><h1 id="doral-fire-protection-title">${title}</h1></section>
    <section class="doral-fire-protection-body" aria-label="${title}">${body}</section>
  </main>`;
  let html = replaceElement(source, /<(div)\b[^>]*\bdata-elementor-type="product-archive"[^>]*>/i, content);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title} – ${use} – DO-RAL d.o.o.</title>`);
  html = html.replace(/<script\b[^>]*class="yoast-schema-graph"[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => head
    .replace(/<link\b[^>]*\b(?:hreflang|rel="canonical")[^>]*>/gi, '')
    .replace(/<link\b[^>]*type="application\/rss\+xml"[^>]*>/gi, '')
    .replace(/<meta\b[^>]*(?:property="og:(?:title|url|description|image)[^"]*"|name="description")[^>]*>/gi, '')
    .replace('</head>', `<link rel="canonical" href="${route}">\n<link rel="alternate" hreflang="sl" href="${slRoute}">\n<link rel="alternate" hreflang="en" href="${enRoute}">\n<meta property="og:title" content="${title} – DO-RAL d.o.o.">\n</head>`));
  html = html.replace(/\b(?:current-menu-item|elementor-item-active)\b/g, '').replace(/\s+aria-current="page"/g, '');
  return html;
}
