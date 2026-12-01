import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs-site/out');
const basePath = process.env.PAGES_BASE_PATH ?? '';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer((request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (basePath && pathname !== basePath && !pathname.startsWith(basePath + '/')) { response.writeHead(404); response.end('Not found'); return; }
    const relative = pathname.slice(basePath.length).replace(/^\/+/, '');
    let target = path.resolve(root, relative);
    if (target !== root && !target.startsWith(root + path.sep)) { response.writeHead(403); response.end('Forbidden'); return; }
    if (statSync(target).isDirectory()) target = path.join(target, 'index.html');
    response.writeHead(200, { 'content-type': types[path.extname(target)] || 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(readFileSync(target));
  } catch { response.writeHead(404); response.end('Not found'); }
});
server.listen(3077, '127.0.0.1', () => console.log('Docs preview: http://127.0.0.1:3077' + basePath + '/'));
