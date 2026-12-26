// Opens the ready-made site in docs/ in the browser. It needs Node.js and nothing else.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { exec } from 'node:child_process';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'docs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.bin': 'application/octet-stream', '.pdf': 'application/pdf', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(root, path)); if (!file.startsWith(root + sep)) throw new Error('outside');
    const body = await readFile(file); res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
});
let port = 4180;
server.on('error', (e) => { if (e.code === 'EADDRINUSE' && port < 4200) server.listen(++port, '127.0.0.1'); else throw e; });
server.on('listening', () => {
  const url = `http://localhost:${port}/`; console.log(`\n  The site is open at ${url}\n  Close this window to stop it.\n`);
  if (!process.env.NO_OPEN) exec(process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`, () => {});
});
server.listen(port, '127.0.0.1');
