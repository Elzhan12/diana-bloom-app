import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { isSupabase, uploadImage, list, insert, getSetting } from './db.js';

const ADMIN_ID = '00000000-0000-4000-8000-000000000001';
import { ensureAdminPassword, verifyPassword, createSession, readSession, destroySession, changePassword, rateLimit, rateLimitFail, rateLimitReset } from './auth.js';
import * as store from './store.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const PORT = Number(process.env.PORT || 8090);
const COOKIE = 'chest_session';
const MAX_BODY = 8 * 1024 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function send(res, status, body, headers) {
  const payload = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, Object.assign({
    'Content-Type': typeof body === 'string' && body.startsWith('{') ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  }, headers || {}));
  res.end(payload);
}

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error('Файл слишком большой'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function setSessionCookie(res, token, maxAge) {
  const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';
  res.setHeader('Set-Cookie', COOKIE + '=' + token + '; HttpOnly; Path=/; SameSite=Lax; Max-Age=' + maxAge + secure);
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', COOKIE + '=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
}

function clientIp(req) {
  return (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'local';
}

function parseMultipart(buffer, contentType) {
  const match = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || '');
  if (!match) throw new Error('Не удалось прочитать файл');
  const boundary = '--' + (match[1] || match[2]).trim();
  const parts = buffer.toString('latin1').split(boundary);
  const fields = {};
  let file = null;
  for (const part of parts) {
    if (!part || part === '--' || part === '--\r\n' || part === '\r\n') continue;
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd < 0) continue;
    const rawHeaders = part.slice(0, headerEnd);
    const nameMatch = /name="([^"]+)"/i.exec(rawHeaders);
    const fileMatch = /filename="([^"]*)"/i.test(rawHeaders);
    const typeMatch = /Content-Type:\s*([^\r\n]+)/i.exec(rawHeaders);
    let content = part.slice(headerEnd + 4);
    if (content.endsWith('\r\n')) content = content.slice(0, -2);
    if (!nameMatch) continue;
    if (fileMatch) {
      file = {
        filename: /filename="([^"]*)"/i.exec(rawHeaders)[1],
        contentType: typeMatch ? typeMatch[1].trim() : 'application/octet-stream',
        buffer: Buffer.from(content, 'latin1')
      };
    } else {
      fields[nameMatch[1]] = content;
    }
  }
  return { fields, file };
}

function detectImage(buffer) {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  const sig = buffer.slice(0, 8).toString('hex');
  if (sig === '89504e470d0a1a0a') return { ext: 'png', type: 'image/png' };
  if (buffer.slice(0, 4).toString() === 'RIFF' && buffer.slice(8, 12).toString() === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

async function requireAdmin(req, res) {
  const token = parseCookies(req)[COOKIE];
  const session = await readSession(token);
  if (!session) {
    json(res, 401, { error: 'Требуется вход' });
    return null;
  }
  const profiles = await list('profiles', { eq: { id: session.userId } });
  const role = profiles.length ? profiles[0].role : (session.userId === ADMIN_ID ? 'admin' : 'user');
  if (role !== 'admin') {
    json(res, 403, { error: 'Недостаточно прав' });
    return null;
  }
  return session;
}

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  if (rel === 'admin' || rel === 'admin/') rel = 'admin/index.html';
  if (rel.startsWith('.') || rel.startsWith('server/') || rel.startsWith('migrations/')) {
    send(res, 403, 'Forbidden');
    return;
  }
  const target = path.join(root, rel);
  if (!target.startsWith(root)) {
    send(res, 403, 'Forbidden');
    return;
  }
  fs.stat(target, (err, stat) => {
    if (err || !stat.isFile()) {
      send(res, 404, 'Not found');
      return;
    }
    const ext = path.extname(target).toLowerCase();
    const cache = (ext === '.html' || ext === '.js' || ext === '.css') ? 'no-cache' : 'public, max-age=3600';
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(target).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);
  const method = req.method.toUpperCase();

  try {
    if (pathname.startsWith('/api/')) {
      if (method === 'OPTIONS') {
        res.writeHead(204, { Allow: 'GET,POST,PUT,PATCH,DELETE,OPTIONS' });
        res.end();
        return;
      }

      if (pathname === '/api/catalog' && method === 'GET') {
        json(res, 200, await store.publicCatalog());
        return;
      }

      if (pathname === '/api/orders' && method === 'POST') {
        const ip = clientIp(req);
        const limit = rateLimit('order:' + ip);
        if (!limit.ok) {
          json(res, 429, { error: 'Слишком много заказов, попробуйте позже' });
          return;
        }
        const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
        const result = await store.createOrder(body);
        json(res, 201, { ok: true, order: result });
        return;
      }

      if (pathname === '/api/admin/login' && method === 'POST') {
        const ip = clientIp(req);
        const limit = rateLimit('login:' + ip);
        if (!limit.ok) {
          json(res, 429, { error: 'Слишком много попыток. Подождите ' + Math.ceil(limit.retry / 60) + ' мин.' });
          return;
        }
        const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
        const stored = await getSetting('admin_hash');
        if (!stored) {
          json(res, 503, { error: 'Администратор не настроен: задайте ADMIN_PASSWORD в окружении сервера' });
          return;
        }
        if (!(await verifyPassword(String(body.password || ''), stored))) {
          rateLimitFail('login:' + ip);
          json(res, 401, { error: 'Неверный пароль' });
          return;
        }
        rateLimitReset('login:' + ip);
        const session = await createSession(ADMIN_ID);
        setSessionCookie(res, session.token, 7 * 24 * 60 * 60);
        json(res, 200, { ok: true });
        return;
      }

      if (pathname === '/api/admin/logout' && method === 'POST') {
        await destroySession(parseCookies(req)[COOKIE]);
        clearSessionCookie(res);
        json(res, 200, { ok: true });
        return;
      }

      if (pathname === '/api/admin/session' && method === 'GET') {
        const session = await readSession(parseCookies(req)[COOKIE]);
        json(res, 200, { authenticated: !!session, driver: isSupabase() ? 'supabase' : 'local' });
        return;
      }

      if (pathname.startsWith('/api/admin/')) {
        const admin = await requireAdmin(req, res);
        if (!admin) return;

        if (pathname === '/api/admin/stats' && method === 'GET') {
          json(res, 200, await store.stats());
          return;
        }

        if (pathname === '/api/admin/settings' && method === 'GET') {
          json(res, 200, { driver: isSupabase() ? 'supabase' : 'local' });
          return;
        }

        if (pathname === '/api/admin/settings' && method === 'PUT') {
          const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
          const next = String(body.newPassword || '');
          if (next.length < 6) {
            json(res, 400, { error: 'Новый пароль должен быть не короче 6 символов' });
            return;
          }
          await changePassword(String(body.currentPassword || ''), next);
          clearSessionCookie(res);
          json(res, 200, { ok: true });
          return;
        }

        if (pathname === '/api/admin/products' && method === 'GET') {
          json(res, 200, await store.adminProducts());
          return;
        }

        if (pathname === '/api/admin/products' && method === 'POST') {
          const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
          json(res, 201, await store.createProduct(body));
          return;
        }

        if (pathname.startsWith('/api/admin/products/') && method === 'PUT') {
          const id = pathname.split('/').pop();
          const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
          json(res, 200, await store.updateProduct(id, body));
          return;
        }

        if (pathname.startsWith('/api/admin/products/') && method === 'DELETE') {
          const id = pathname.split('/').pop();
          await store.deleteProduct(id);
          json(res, 200, { ok: true });
          return;
        }

        if (pathname.startsWith('/api/admin/products/') && pathname.endsWith('/image') && method === 'POST') {
          const id = pathname.split('/')[4];
          const { file } = parseMultipart(await readBody(req), req.headers['content-type']);
          if (!file) {
            json(res, 400, { error: 'Фотография не загружена' });
            return;
          }
          if (file.buffer.length > 5 * 1024 * 1024) {
            json(res, 400, { error: 'Фотография больше 5 МБ' });
            return;
          }
          const info = detectImage(file.buffer);
          if (!info) {
            json(res, 400, { error: 'Поддерживаются только JPG, PNG и WEBP' });
            return;
          }
          const uploaded = await uploadImage(file.buffer, info.ext, info.type);
          json(res, 201, { url: uploaded.url, path: uploaded.path });
          return;
        }

        if (pathname === '/api/admin/categories' && method === 'GET') {
          json(res, 200, await store.adminCategories());
          return;
        }

        if (pathname === '/api/admin/categories' && method === 'POST') {
          json(res, 201, await store.createCategory(JSON.parse((await readBody(req)).toString('utf8') || '{}')));
          return;
        }

        if (pathname.startsWith('/api/admin/categories/') && method === 'PUT') {
          const id = pathname.split('/').pop();
          json(res, 200, await store.updateCategory(id, JSON.parse((await readBody(req)).toString('utf8') || '{}')));
          return;
        }

        if (pathname.startsWith('/api/admin/categories/') && method === 'DELETE') {
          const id = pathname.split('/').pop();
          await store.deleteCategory(id);
          json(res, 200, { ok: true });
          return;
        }

        if (pathname === '/api/admin/orders' && method === 'GET') {
          json(res, 200, await store.adminOrders());
          return;
        }

        if (pathname.startsWith('/api/admin/orders/') && method === 'PATCH') {
          const id = pathname.split('/')[4];
          const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
          json(res, 200, await store.setOrderStatus(id, String(body.status || '')));
          return;
        }

        json(res, 404, { error: 'Неизвестный метод' });
        return;
      }

      json(res, 404, { error: 'Неизвестный путь' });
      return;
    }

    if (method !== 'GET' && method !== 'HEAD') {
      send(res, 405, 'Method not allowed');
      return;
    }

    serveStatic(req, res, pathname);
  } catch (error) {
    json(res, 400, { error: error.message || 'Ошибка запроса' });
  }
});

await ensureAdminPassword();
if (isSupabase()) {
  const existing = await list('profiles', { eq: { id: ADMIN_ID } });
  if (!existing.length) await insert('profiles', { id: ADMIN_ID, role: 'admin' });
} else {
  const { seedLocal } = await import('./seed.js');
  await seedLocal();
}

server.listen(PORT, () => {
  console.log('Diana Bloom server: http://localhost:' + PORT);
  console.log('Admin: http://localhost:' + PORT + '/admin');
  console.log('Driver: ' + (isSupabase() ? 'supabase' : 'local (development)'));
});