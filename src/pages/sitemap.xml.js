import manifest from '../data/mirror-manifest.json';

const origin = 'https://doral.si';

export function GET() {
  const routes = manifest.pages.map((page) => page.route);
  const croatian = routes.filter((route) => route.startsWith('/en/')).map((route) => route.replace(/^\/en\//, '/hr/'));
  const customPairs = [
    ['/izdelek/adler-pyrolan/', '/en/product/adler-pyrolan/'],
    ['/izdelek/norflam-tp/', '/en/product/norflam-tp/'],
    ['/izdelek/norflam-w101/', '/en/product/norflam-w101/'],
    ['/izdelek/norflam-w212/', '/en/product/norflam-w212/'],
    ['/izdelek/norflam-w310-nt-deco/', '/en/product/norflam-w310-nt-deco/'],
    ['/izdelek/norflam-w313/', '/en/product/norflam-w313/'],
    ['/kategorija-izdelka/barve-in-premazi-za-kovino/letalski-programi/', '/en/product-category/paints-and-coatings-for-metal/aviation-programs/'],
    ['/kategorija-izdelka/barve-in-premazi-za-les/protipozarna-lesna-zascita/', '/en/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/'],
    ['/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/', '/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/'],
    ['/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/protipozarna-lesna-zascita/', '/en/product-category/paints-and-coatings-for-wood/external-coatings/fire-protection-for-wood/'],
    ['/brosure-in-letaki/les/', '/en/brochures-and-flyers/wood/'],
    ['/brosure-in-letaki/kovina/', '/en/brochures-and-flyers/metal/'],
    ['/barve-in-premazi/', '/en/paints-and-coatings/'],
  ];
  const customRoutes = customPairs.flatMap(([sl, en]) => [sl, en, en.replace(/^\/en\//, '/hr/')]);
  const unique = [...new Set([...routes, ...croatian, ...customRoutes])];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${unique.map((route) => `  <url><loc>${origin}${route}</loc></url>`).join('\n')}\n</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
