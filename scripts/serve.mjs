// Minimal static server for a built site. Compressible responses are sent with
// brotli, or gzip for clients without it, so transfer sizes measured against it
// are comparable to a real host or CDN.
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg',
};
const compressible = /^(text\/|application\/(json|xml|manifest\+json|wasm)|image\/svg)/;
const brotliAsync = promisify(brotliCompress);
const gzipAsync = promisify(gzip);
// Brotli at quality 11, as CDNs and hosts that precompress static files send it.
const encoders = {
  br: body => brotliAsync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: body.length } }),
  gzip: body => gzipAsync(body),
};
// Compressed bodies are kept per file, size and modification time, and serve()
// fills the cache before it listens: brotli at quality 11 takes up to a few
// hundred milliseconds on a large page, which would skew the timings Lighthouse
// measures.
const compressed = new Map();

function negotiate(header = '') {
  const accepted = new Map();
  for (const part of header.toLowerCase().split(',')) {
    const [name, ...params] = part.trim().split(';');
    const q = params.map(param => param.trim().match(/^q=([\d.]+)$/)?.[1]).find(Boolean);
    if (name) accepted.set(name, q === undefined ? 1 : Number(q));
  }
  return Object.keys(encoders).find(name => (accepted.get(name) ?? accepted.get('*') ?? 0) > 0);
}

async function encode(file, info, encoding) {
  const key = `${encoding}\0${file}`;
  const cached = compressed.get(key);
  if (cached?.mtimeMs === info.mtimeMs && cached.size === info.size) return cached.body;
  const body = await encoders[encoding](await readFile(file));
  compressed.set(key, { mtimeMs: info.mtimeMs, size: info.size, body });
  return body;
}

async function resolveFile(directory, pathname) {
  let file = path.resolve(directory, `.${decodeURIComponent(pathname)}`);
  if (file !== directory && !file.startsWith(`${directory}${path.sep}`)) return null;
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    await stat(file);
    return file;
  } catch {
    return null;
  }
}

async function precompress(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  await Promise.all(entries.filter(entry => entry.isFile() && compressible.test(types[path.extname(entry.name).toLowerCase()] || ''))
    .map(async entry => {
      const file = path.join(entry.parentPath, entry.name);
      const info = await stat(file);
      await Promise.all(Object.keys(encoders).map(encoding => encode(file, info, encoding)));
    }));
}

export async function serve(directory, port, host = '127.0.0.1') {
  const base = path.resolve(directory);
  await precompress(base);
  const server = createServer(async (request, response) => {
    try {
      const { pathname } = new URL(request.url, 'http://localhost');
      let status = 200;
      let file = await resolveFile(base, pathname);
      if (!file) {
        status = 404;
        file = await resolveFile(base, '/404.html');
        if (!file) { response.writeHead(404).end(); return; }
      }
      const type = types[path.extname(file).toLowerCase()] || 'application/octet-stream';
      const headers = { 'Content-Type': type, 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' };
      const encoding = compressible.test(type) ? negotiate(request.headers['accept-encoding']) : undefined;
      let body;
      if (encoding) {
        body = await encode(file, await stat(file), encoding);
        headers['Content-Encoding'] = encoding;
      } else {
        body = await readFile(file);
      }
      headers['Content-Length'] = body.length;
      response.writeHead(status, headers);
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch {
      if (!response.headersSent) response.writeHead(500);
      response.end();
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve(server));
  });
}
