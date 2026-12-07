// Momo and the Firefly Jar — a tiny static file server for local
// play-testing. Serves this directory on http://localhost:8080; the game
// itself never needs it (game/index.html opens from any static host).
//
//   node serve.ts

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

createServer(async (req, res) => {
  const path = join(here, decodeURIComponent(req.url ?? '/').split('?')[0]);
  if (!path.startsWith(here)) {
    res.writeHead(403);
    res.end();
    return;
  }
  try {
    const body = await readFile(path === here ? join(here, 'game/index.html') : path);
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
}).listen(8080, () => console.log('http://localhost:8080'));
