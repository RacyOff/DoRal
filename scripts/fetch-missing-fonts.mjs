import fs from 'node:fs/promises';
import path from 'node:path';

const origin = 'https://doral.si';
const files = [
  '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/fa-regular-400.woff2',
  '/wp-content/themes/industrium/fonts/fa-regular-400.woff2',
  '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/fa-brands-400.woff2',
  '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/fa-brands-400.woff',
  '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/fa-brands-400.ttf',
  '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/fa-solid-900.woff2',
  '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/fa-solid-900.woff',
  '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/fa-solid-900.ttf',
  '/wp-content/plugins/elementor/assets/lib/eicons/fonts/eicons.woff2',
  '/wp-content/plugins/elementor/assets/lib/eicons/fonts/eicons.woff',
  '/wp-content/plugins/elementor/assets/lib/eicons/fonts/eicons.ttf',
  '/wp-content/themes/industrium/fonts/fontello.woff2',
  '/wp-content/themes/industrium/fonts/fontello.woff',
  '/wp-content/themes/industrium/fonts/fontello.ttf',
  '/wp-content/themes/industrium/fonts/fa-solid-900.woff2',
  '/wp-content/themes/industrium/fonts/fa-solid-900.woff',
  '/wp-content/themes/industrium/fonts/fa-solid-900.ttf',
  '/wp-content/themes/industrium/fonts/fa-brands-400.woff2',
  '/wp-content/themes/industrium/fonts/fa-brands-400.woff',
  '/wp-content/themes/industrium/fonts/fa-brands-400.ttf',
  '/wp-content/plugins/revslider/public/assets/fonts/revicons/revicons.woff',
  '/wp-content/plugins/revslider/public/assets/fonts/revicons/revicons.ttf',
];

for (const file of files) {
  const target = path.join(process.cwd(), 'public', file.replace(/^\/+/, ''));
  try {
    await fs.mkdir(path.dirname(target), { recursive: true });
    const res = await fetch(origin + file);
    if (!res.ok) throw new Error(`${res.status}`);
    await fs.writeFile(target, Buffer.from(await res.arrayBuffer()));
    console.log(`saved ${file}`);
  } catch (err) {
    console.warn(`failed ${file}: ${err.message}`);
  }
}
