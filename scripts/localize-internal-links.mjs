import fs from 'node:fs/promises';
import path from 'node:path';

const mirroredDir = path.join(process.cwd(), 'src', 'data', 'mirrored');
const files = (await fs.readdir(mirroredDir)).filter((file) => file.endsWith('.html'));

function localize(html) {
  return html
    .replace(/(href|action)=("|')https:\/\/doral\.si\/?\2/gi, '$1=$2/$2')
    .replace(/(href|action)=("|')https:\/\/doral\.si(\/[^"']*)\2/gi, '$1=$2$3$2')
    .replace(/(href|action)=("|')\/\/doral\.si(\/[^"']*)\2/gi, '$1=$2$3$2')
    .replace(/(href|action)=("|')\/\/doral\.si\/?\2/gi, '$1=$2/$2')
    .replace(/(src|srcset|data-src|data-srcset)=("|')https:\/\/doral\.si(\/[^"']*)\2/gi, '$1=$2$3$2')
    .replace(/(src|srcset|data-src|data-srcset)=("|')\/\/doral\.si(\/[^"']*)\2/gi, '$1=$2$3$2');
}

let changed = 0;
for (const file of files) {
  const filePath = path.join(mirroredDir, file);
  const before = await fs.readFile(filePath, 'utf8');
  const after = localize(before);
  if (after !== before) {
    await fs.writeFile(filePath, after);
    changed++;
  }
}

console.log(`localized internal links in ${changed}/${files.length} files`);
