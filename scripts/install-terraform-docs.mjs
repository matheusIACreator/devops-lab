import { mkdir, writeFile, chmod } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const version = '0.25.1';
const platform = { win32: 'windows', linux: 'linux', darwin: 'darwin' }[process.platform];
const arch = { x64: 'amd64', arm64: 'arm64' }[process.arch];
if (!platform || !arch) throw new Error('Unsupported terraform-docs platform');
const directory = path.join(root, '.tools', 'terraform-docs');
const binary = path.join(directory, 'terraform-docs' + (platform === 'windows' ? '.exe' : ''));
if (existsSync(binary) && execFileSync(binary, ['version'], { encoding: 'utf8' }).includes('v' + version)) {
  console.log('terraform-docs v' + version + ' already installed');
  process.exit(0);
}
const asset = 'terraform-docs-v' + version + '-' + platform + '-' + arch + (platform === 'windows' ? '.zip' : '.tar.gz');
const base = 'https://github.com/terraform-docs/terraform-docs/releases/download/v' + version + '/';
async function download(name) {
  const response = await fetch(base + name, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error('Download failed: ' + name + ' HTTP ' + response.status);
  return Buffer.from(await response.arrayBuffer());
}
const [archive, checksums] = await Promise.all([download(asset), download('terraform-docs-v' + version + '.sha256sum')]);
const expected = checksums.toString('utf8').split(/\r?\n/).map(line => line.trim().split(/\s+/)).find(parts => parts.at(-1)?.replace(/^\*/, '') === asset)?.[0];
const actual = createHash('sha256').update(archive).digest('hex');
if (!expected || expected !== actual) throw new Error('terraform-docs checksum mismatch');
await mkdir(directory, { recursive: true });
const filename = path.join(root, '.tools', asset);
await writeFile(filename, archive);
execFileSync('tar', ['-xf', filename, '-C', directory], { stdio: 'inherit' });
if (platform !== 'windows') await chmod(binary, 0o755);
console.log(execFileSync(binary, ['version'], { encoding: 'utf8' }).trim());
