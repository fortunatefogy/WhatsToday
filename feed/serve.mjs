import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = process.env.PORT || 8787;

createServer(async (req, res) => {
  if (req.url?.split('?')[0] !== '/feed.json') return res.writeHead(404).end();
  try {
    const body = await readFile(new URL('./out/feed.json', import.meta.url));
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }).end(body);
  } catch {
    res.writeHead(503).end('Run "npm run build" first');
  }
}).listen(port, () => console.log(`Feed at http://localhost:${port}/feed.json`));
