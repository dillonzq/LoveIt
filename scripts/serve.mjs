// Minimal static server for a built site. Compressible responses are sent with
// brotli, or gzip for clients without it, so transfer sizes measured against it
// are comparable to a real host or CDN.
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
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

// Picks the coding with the highest weight in Accept-Encoding among `codings`
// and identity, the earlier coding first on a tie (RFC 9110, section 12.5.3).
// Returns 'identity' to send the file as is and null when the client excludes
// every coding the server has for it. Without the header the file is sent as is.
function negotiate(header, codings) {
  if (header === undefined) return 'identity';
  const weights = new Map();
  for (const part of header.toLowerCase().split(',')) {
    const [name, ...params] = part.split(';').map(item => item.trim());
    if (!name) continue;
    const q = params.map(param => param.match(/^q\s*=\s*([\d.]+)$/)?.[1]).find(value => value !== undefined);
    weights.set(name, q === undefined ? 1 : Number(q) || 0);
  }
  // Identity is acceptable unless named with q=0 or excluded by *;q=0.
  const weight = name => weights.get(name) ?? (name === 'identity' ? Number(weights.get('*') !== 0) : weights.get('*') ?? 0);
  let best = null;
  for (const name of [...codings, 'identity']) {
    if (weight(name) > 0 && (best === null || weight(name) > weight(best))) best = name;
  }
  return best;
}

// Returns the bodies of a file in the given codings, compressing each one at
// most once per file size and modification time.
async function compress(cache, file, encodings) {
  const info = await stat(file);
  const fresh = entry => entry?.mtimeMs === info.mtimeMs && entry.size === info.size;
  const missing = encodings.filter(encoding => !fresh(cache.get(`${encoding}\0${file}`)));
  if (missing.length) {
    const input = await readFile(file);
    await Promise.all(missing.map(async encoding => {
      cache.set(`${encoding}\0${file}`, { mtimeMs: info.mtimeMs, size: info.size, body: await encoders[encoding](input) });
    }));
  }
  return encodings.map(encoding => cache.get(`${encoding}\0${file}`).body);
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

// Brotli at quality 11 takes up to a few hundred milliseconds on a large page,
// which would skew the timings Lighthouse measures, so serve() compresses every
// compressible file before it listens, a few files at a time. A file that
// or directory that cannot be read is left for the request that asks for it.
async function precompress(cache, directory) {
  const files = [];
  const walk = async folder => {
    let entries;
    try {
      entries = await readdir(folder, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) await walk(file);
      else if ((entry.isFile() || entry.isSymbolicLink()) && compressible.test(types[path.extname(entry.name).toLowerCase()] || '')) files.push(file);
    }
  };
  await walk(directory);
  const worker = async () => {
    for (let file = files.pop(); file !== undefined; file = files.pop()) {
      try {
        if ((await stat(file)).isFile()) await compress(cache, file, Object.keys(encoders));
      } catch {
        // Requests for this file report the error.
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism()) }, worker));
}

export async function serve(directory, port, host = '127.0.0.1') {
  const base = path.resolve(directory);
  const cache = new Map();
  await precompress(cache, base);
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
      const encoding = negotiate(request.headers['accept-encoding'], compressible.test(type) ? Object.keys(encoders) : []);
      if (!encoding) { response.writeHead(406, { Vary: 'Accept-Encoding' }).end(); return; }
      let body;
      if (encoding === 'identity') {
        body = await readFile(file);
      } else {
        [body] = await compress(cache, file, [encoding]);
        headers['Content-Encoding'] = encoding;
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
