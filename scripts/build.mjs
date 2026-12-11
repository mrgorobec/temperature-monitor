import { cp, mkdir, readdir, readFile, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'site');
const output = path.join(root, 'dist');
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
// Retire the old single-file viewer from the generated directory.
await unlink(path.join(output, 'viewer.js')).catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
const html = await readFile(path.join(output, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="((?:assets|js)\/[^"#]+|style\.css)"/g)) {
  await readFile(path.join(output, match[1]));
}
console.log(`Static site built in dist/ (${(await readdir(path.join(output, 'js'))).length} JS modules).`);
