import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

createServer(async (_request, response) => {
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end(await readFile(new URL('../docs/design/mockup.html', import.meta.url)));
}).listen(4173, '127.0.0.1', () => console.log('Design: http://127.0.0.1:4173'));
