import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const config = JSON.parse(readFileSync(new URL('./wrangler.json', import.meta.url), 'utf8'));
const source = new URL('../../projects/videoblobs/src/', import.meta.url);
const output = new URL('./dist/', import.meta.url);

for (const { pattern } of config.routes) {
  const relativePath = pattern.slice('videoblobs.com/'.length);
  const sourcePath = relativePath === 'favicon.ico' ? 'assets/icons/favicon.ico' : relativePath;
  const target = new URL(relativePath, output);
  mkdirSync(dirname(fileURLToPath(target)), { recursive: true });
  copyFileSync(new URL(sourcePath, source), target);
}
