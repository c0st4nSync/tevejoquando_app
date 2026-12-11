// Servidor local: entrega o calendário e busca links .ics (o navegador não consegue sozinho).
// Uso: node server.js  ->  http://localhost:8321
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8321;
const DIST = path.join(__dirname, 'app', 'dist'); // build do React: npm run build dentro de app/
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const MAX = 5 * 1024 * 1024;
const allowed = u => u.protocol === 'https:' && !u.port &&
  (u.hostname === 'calendar.google.com' || u.hostname.endsWith('.icloud.com'));

async function download(link) {
  let url = new URL(link);
  for (let i = 0; i < 5; i++) {
    if (!allowed(url)) throw new Error('Só aceito links do Google Agenda ou do iCloud.');
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
    if (res.status >= 300 && res.status < 400) { url = new URL(res.headers.get('location'), url); continue; }
    if (!res.ok) throw new Error(`O servidor do calendário respondeu ${res.status}. Confira o link.`);
    const chunks = [];
    let size = 0;
    for await (const chunk of res.body) {
      size += chunk.length;
      if (size > MAX) throw new Error('Calendário maior que 5 MB.');
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
  throw new Error('Redirecionamentos demais.');
}

http.createServer(async (req, res) => {
  const send = (status, type, body) => {
    res.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'X-Calendario': '1', 'Cache-Control': 'no-store' });
    res.end(body);
  };
  // impede que outros sites usem este servidor
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) return send(403, 'text/plain', 'Proibido');
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === '/' || url.pathname.startsWith('/assets/') || /^\/[\w.-]+\.(svg|png|webmanifest|json|js)$/.test(url.pathname)) {
    const file = path.normalize(path.join(DIST, url.pathname === '/' ? 'index.html' : url.pathname));
    if (!file.startsWith(DIST) || !fs.existsSync(file)) return send(404, 'text/plain', 'Rode npm run build dentro da pasta app.');
    return send(200, TYPES[path.extname(file)] || 'application/octet-stream', fs.readFileSync(file));
  }
  if (url.pathname === '/ical') {
    if (req.headers['x-calendario'] !== '1') return send(403, 'text/plain', 'Proibido');
    try { return send(200, 'text/calendar', await download(url.searchParams.get('url'))); }
    catch (e) { return send(502, 'text/plain', e.message); }
  }
  send(404, 'text/plain', 'Não encontrado');
}).listen(PORT, '127.0.0.1', () => console.log(`Calendário em http://localhost:${PORT}  (feche esta janela para parar)`));
