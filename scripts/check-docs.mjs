import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs');
function walk(directory) { return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(directory, entry.name)) : entry.name.endsWith('.md') ? [path.join(directory, entry.name)] : []); }
const files = walk(root);
const paths = new Set(files.map(file => '/' + path.relative(root, file).replaceAll('\\', '/').replace(/\.md$/, '').replace(/^index$/, '')));
const problems = [];
for (const file of files) {
  const content = readFileSync(file, 'utf8');
  if (!/^# .+/m.test(content)) problems.push(file + ': missing title');
  for (const match of content.matchAll(/\]\((\/[^\s)]*)\)/g)) {
    const target = decodeURIComponent(match[1].split('#')[0]).replace(/\/$/, '') || '/';
    if (!paths.has(target)) problems.push(path.relative(root, file) + ': invalid internal link ' + target);
  }
  for (const match of content.matchAll(/\]\(([^\s):]+\.md(?:#[^\s)]*)?)\)/g)) {
    const target = path.resolve(path.dirname(file), match[1].split('#')[0]);
    if (!target.startsWith(root + path.sep) || !existsSync(target)) problems.push(path.relative(root, file) + ': invalid Markdown link ' + match[1]);
  }
}
for (const name of ['terraform', 'state-store']) {
  const content = readFileSync(path.join(root, 'reference', name + '.md'), 'utf8');
  if (!content.includes('<!-- BEGIN_TF_DOCS -->') || !content.includes('## Inputs') || !content.includes('## Resources')) problems.push('Missing generated reference: ' + name);
}
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
else console.log('Documentation OK: ' + files.length + ' pages, internal links and generated references.');
