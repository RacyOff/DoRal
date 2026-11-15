import fs from 'node:fs/promises';
import path from 'node:path';

const mirroredDir = path.join(process.cwd(), 'src', 'data', 'mirrored');
const files = (await fs.readdir(mirroredDir)).filter((file) => file.endsWith('.html'));
const hits = [];

for (const file of files) {
  const html = await fs.readFile(path.join(mirroredDir, file), 'utf8');
  const matches = html.match(/(?:href|action)=["']https?:\/\/doral\.si[^"']*["']/gi);
  if (matches) hits.push({ file, matches: matches.slice(0, 5) });
}

console.log(JSON.stringify({ filesWithRemoteInternalLinks: hits.length, sample: hits.slice(0, 10) }, null, 2));
