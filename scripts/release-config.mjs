import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
export function validateRelease(value) {
  if (!value || Array.isArray(value) || typeof value !== 'object' || Object.keys(value).some(key => !['image', 'revision', 'app_port'].includes(key))) throw new Error('Invalid release fields');
  if (typeof value.revision !== 'string' || !/^[a-f0-9]{40}$/.test(value.revision)) throw new Error('Release requires a full commit SHA');
  if (typeof value.image !== 'string' || !/^[a-z0-9./:_-]+$/.test(value.image) || !value.image.endsWith(':' + value.revision)) throw new Error('Image tag must match the release SHA');
  if (value.app_port !== 3000) throw new Error('Release must use port 3000');
  return { image: value.image, revision: value.revision, app_port: value.app_port };
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [mode, output, input, revision] = process.argv.slice(2);
  if (!['write', 'validate'].includes(mode) || !output || !input) throw new Error('Use write OUTPUT IMAGE SHA or validate OUTPUT INPUT');
  let value;
  if (mode === 'write') value = validateRelease({ image: input, revision, app_port: 3000 });
  else {
    try { value = validateRelease(JSON.parse(readFileSync(input, 'utf8'))); }
    catch { throw new Error('Release metadata invalid; configuration was not overwritten'); }
  }
  writeFileSync(output, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 });
}
