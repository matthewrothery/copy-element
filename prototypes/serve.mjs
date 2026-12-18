// Local static server + preview-comments API for prototypes/. Node stdlib only.
// Usage: node prototypes/serve.mjs   (PORT env, default 4321, binds 127.0.0.1 only)
// COMMENTS_STORE: comments folder (default prototypes/.preview-comments). COMMENTS_ORIGIN: an extra allowed
// Origin, for a dev server that proxies /api/comments here (website: http://localhost:3000).
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync, mkdirSync, existsSync, linkSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const STORE = resolve(process.env.COMMENTS_STORE ?? join(ROOT, '.preview-comments'));
const EXTRA_ORIGIN = process.env.COMMENTS_ORIGIN;
const PORT = Number(process.env.PORT) || 4321;
const HOST = '127.0.0.1';
const COMMENT_LIMIT = 50, NOTE_LIMIT = 2000, REPLY_LIMIT = 50, BODY_LIMIT = 2 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PAGE = /^[a-z0-9][a-z0-9_-]{0,63}(\/[a-z0-9][a-z0-9_-]{0,63}){0,7}$/i; // site paths: compare/divmagic
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
};

class HttpError extends Error { constructor(status) { super(String(status)); this.status = status; } }
const isRecord = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const validText = (v) => typeof v === 'string' && v.length <= NOTE_LIMIT && Boolean(v.trim());
const bounded = (v, n) => typeof v === 'string' && v.length <= n;
const fraction = (v) => typeof v === 'number' && v >= 0 && v <= 1;

function isComment(c) {
  if (!isRecord(c) || !validText(c.text) || !isRecord(c.anchor) || c.archived !== undefined) return false;
  if (c.replies !== undefined && (!Array.isArray(c.replies) || c.replies.length > REPLY_LIMIT ||
      !c.replies.every((r) => isRecord(r) && typeof r.id === 'string' && UUID.test(r.id) && validText(r.text) && bounded(r.at, 30)))) return false;
  const a = c.anchor;
  return bounded(a.selector, 2048) && Boolean(a.selector) && bounded(a.arcletId, 256) && bounded(a.label, 140) &&
    fraction(a.relativeX) && fraction(a.relativeY) &&
    [a.pageX, a.pageY, a.viewportWidth, a.viewportHeight].every(Number.isSafeInteger);
}
// Keep only known fields so clients cannot smuggle extra keys into the store.
const clean = (c) => ({
  anchor: Object.fromEntries(['selector', 'arcletId', 'label', 'pageX', 'pageY', 'relativeX', 'relativeY', 'viewportWidth', 'viewportHeight'].map((k) => [k, c.anchor[k]])),
  text: c.text.trim(),
  ...(c.replies?.length ? { replies: c.replies.map((r) => ({ id: r.id, text: r.text.trim(), at: r.at })) } : {}),
});

// ---- storage -------------------------------------------------------------
function atomicWrite(file, data) {
  mkdirSync(STORE, { recursive: true, mode: 0o700 });
  const tmp = join(STORE, `.${randomUUID()}.tmp`);
  try {
    writeFileSync(tmp, data, { mode: 0o600, flag: 'wx' });
    renameSync(tmp, file);
  } catch (e) { rmSync(tmp, { force: true }); throw e; }
}
const readBatch = (id) => ({ ...JSON.parse(readFileSync(join(STORE, `${id}.json`), 'utf8')), id });
function readHistory(page) {
  if (!existsSync(STORE)) return [];
  return readdirSync(STORE).flatMap((n) => {
    const id = n.slice(0, -5);
    if (!n.endsWith('.json') || !UUID.test(id)) return [];
    const b = readBatch(id);
    return b.page === page ? [{ b, t: statSync(join(STORE, n)).mtimeMs }] : [];
  }).sort((x, y) => y.t - x.t).map((x) => x.b);
}
function readArchive() {
  try {
    const keys = JSON.parse(readFileSync(join(STORE, 'archive.json'), 'utf8'));
    if (!Array.isArray(keys) || !keys.every((k) => typeof k === 'string')) throw new Error('bad archive');
    return new Set(keys);
  } catch (e) { if (e.code === 'ENOENT') return new Set(); throw e; }
}
const withArchive = (batches, archived) => batches.map((b) => ({
  ...b, comments: b.comments.map((n, i) => archived.has(`${b.id}-${i}`) ? { ...n, archived: true } : n),
}));

// ---- API -----------------------------------------------------------------
function guard(req) {
  // Loopback Host blocks DNS rebinding; Origin (when sent) must be this server.
  const host = req.headers.host;
  const okHosts = [`127.0.0.1:${PORT}`, `localhost:${PORT}`];
  if (!host || !okHosts.includes(host)) throw new HttpError(403);
  const origin = req.headers.origin;
  if (origin && origin !== `http://${host}` && origin !== EXTRA_ORIGIN) throw new HttpError(403);
  if (req.method === 'GET') {
    if (req.headers['x-arclet-review'] !== '1') throw new HttpError(403);
    return;
  }
  if (!origin) throw new HttpError(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new HttpError(400);
  if (Number(req.headers['content-length']) > BODY_LIMIT) throw new HttpError(413);
}
function readBody(req) {
  return new Promise((ok, fail) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > BODY_LIMIT) { fail(new HttpError(413)); req.destroy(); } else chunks.push(c);
    });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { fail(new HttpError(400)); } });
    req.on('error', () => fail(new HttpError(400)));
  });
}
const pageOf = (v) => { if (typeof v !== 'string' || !PAGE.test(v)) throw new HttpError(400); return v; };

function save(p) {
  if (!isRecord(p)) throw new HttpError(400);
  const page = pageOf(p.page);
  if (typeof p.id !== 'string' || !UUID.test(p.id) || !Array.isArray(p.comments) ||
      !p.comments.length || p.comments.length > COMMENT_LIMIT || !p.comments.every(isComment)) throw new HttpError(400);
  mkdirSync(STORE, { recursive: true, mode: 0o700 });
  const tmp = join(STORE, `.${randomUUID()}.tmp`);
  try {
    writeFileSync(tmp, JSON.stringify({ path: `/${page}`, page, savedAt: new Date().toISOString(), comments: p.comments.map(clean) }, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    linkSync(tmp, join(STORE, `${p.id}.json`)); // fails if id exists: retries are idempotent
  } catch (e) { if (e.code !== 'EEXIST') throw e; } finally { rmSync(tmp, { force: true }); }
  return [204];
}
function changeArchive(page, change) {
  const batches = readHistory(page), archived = readArchive();
  if (change.action === 'archive-all') {
    for (const b of batches) b.comments.forEach((_, i) => archived.add(`${b.id}-${i}`));
  } else {
    if (!batches.find((b) => b.id === change.id)?.comments[change.index]) throw new HttpError(404);
    archived[change.action === 'archive' ? 'add' : 'delete'](`${change.id}-${change.index}`);
  }
  atomicWrite(join(STORE, 'archive.json'), JSON.stringify([...archived]) + '\n');
  return [200, withArchive(batches, archived)];
}
function patch(p) {
  if (!isRecord(p)) throw new HttpError(400);
  const page = pageOf(p.page);
  if (p.action === 'archive-all') return changeArchive(page, { action: 'archive-all' });
  if (typeof p.id !== 'string' || !UUID.test(p.id) || !Number.isSafeInteger(p.index) || p.index < 0) throw new HttpError(400);
  if (p.action === 'archive' || p.action === 'restore') return changeArchive(page, { action: p.action, id: p.id, index: p.index });
  if (!validText(p.text) || (p.action !== 'edit' && p.action !== 'reply') ||
      (p.action === 'reply' && !(typeof p.replyId === 'string' && UUID.test(p.replyId)))) throw new HttpError(400);
  let batch;
  try { batch = readBatch(p.id); } catch (e) { throw new HttpError(e.code === 'ENOENT' ? 404 : 500); }
  const note = batch.comments[p.index];
  if (batch.page !== page || !note) throw new HttpError(404);
  const { id, ...rest } = batch;
  if (p.action === 'edit') note.text = p.text.trim();
  else {
    const replies = note.replies ?? [];
    if (replies.some((r) => r.id === p.replyId)) return [200, batch]; // idempotent retry
    if (replies.length >= REPLY_LIMIT) throw new HttpError(409);
    note.replies = [...replies, { id: p.replyId, text: p.text.trim(), at: new Date().toISOString() }];
  }
  atomicWrite(join(STORE, `${id}.json`), JSON.stringify(rest, null, 2) + '\n');
  return [200, batch];
}

async function api(req, res, url) {
  guard(req);
  let out;
  if (req.method === 'GET') {
    const page = pageOf(url.searchParams.get('page'));
    out = [200, withArchive(readHistory(page), readArchive())];
  } else if (req.method === 'POST') out = save(await readBody(req));
  else if (req.method === 'PATCH') out = patch(await readBody(req));
  else throw new HttpError(405);
  const [status, body] = out;
  res.writeHead(status, { 'Cache-Control': 'no-store', ...(body ? { 'Content-Type': 'application/json' } : {}) });
  res.end(body ? JSON.stringify(body) : undefined);
}

// ---- static --------------------------------------------------------------
function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405);
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { throw new HttpError(400); }
  if (rel.includes('\0') || rel.includes('\\')) throw new HttpError(400);
  if (rel === '/') {
    const links = readdirSync(ROOT).filter((n) => n.endsWith('.html')).map((n) => `<li><a href="/${n}">${n}</a></li>`).join('');
    res.writeHead(200, { 'Content-Type': TYPES['.html'] });
    return res.end(`<!doctype html><meta charset="utf-8"><title>Prototypes</title><h1>Prototypes</h1><ul>${links}</ul>`);
  }
  // No dotfiles (keeps .preview-comments private) and no traversal.
  if (rel.split('/').some((s) => s.startsWith('.'))) throw new HttpError(404);
  const file = resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT + sep)) throw new HttpError(403);
  let st;
  try { st = statSync(file); } catch { throw new HttpError(404); }
  if (!st.isFile()) throw new HttpError(404);
  res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  res.end(req.method === 'HEAD' ? undefined : readFileSync(file));
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname === '/api/comments') await api(req, res, url);
    else serveStatic(req, res, url);
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    if (!res.headersSent) res.writeHead(status);
    res.end();
  }
}).listen(PORT, HOST, () => console.log(`Prototypes: http://${HOST}:${PORT}/  (comments -> ${STORE})`));
