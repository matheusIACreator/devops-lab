import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const binary = path.join(root, '.tools', 'terraform-docs', 'terraform-docs' + (process.platform === 'win32' ? '.exe' : ''));
const check = process.argv.includes('--check');
for (const [module, document] of [['infra', 'terraform'], ['infra/bootstrap', 'state-store']]) {
  const args = ['--config', path.join(root, '.terraform-docs.yml'), '--output-file', path.join(root, 'docs/reference/' + document + '.md')];
  if (check) args.push('--output-check');
  args.push(path.join(root, module));
  execFileSync(binary, args, { stdio: 'inherit' });
}
