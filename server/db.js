import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dataDir = path.join(here, 'data');
const dataFile = path.join(dataDir, 'db.json');
const uploadDir = path.join(root, 'assets', 'uploads');

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BUCKET = process.env.SUPABASE_BUCKET || 'product-images';
const useSupabase = /^https:\/\//.test(SUPABASE_URL) && !!SERVICE_KEY;

const emptyDb = { categories: [], products: [], orders: [], order_items: [], profiles: [], settings: [], sessions: [] };

function readLocal() {
  try {
    const raw = fs.readFileSync(dataFile, 'utf8');
    return Object.assign({}, emptyDb, JSON.parse(raw));
  } catch (_) {
    return Object.assign({}, emptyDb);
  }
}

function writeLocal(db) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(db, null, 2), 'utf8');
}

function newId() {
  return crypto.randomUUID();
}

async function sb(pathname, init = {}) {
  const headers = Object.assign({
    apikey: SERVICE_KEY,
    Authorization: 'Bearer ' + SERVICE_KEY,
    'Content-Type': 'application/json'
  }, init.headers || {});
  const res = await fetch(SUPABASE_URL + pathname, Object.assign({}, init, { headers }));
  const text = await res.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch (_) { body = text; }
  if (!res.ok) {
    const message = body && (body.message || body.error_description || body.hint) ? (body.message || body.error_description || body.hint) : 'HTTP ' + res.status;
    throw new Error('Supabase: ' + message);
  }
  return body;
}

function sbList(table, query) {
  const params = new URLSearchParams();
  params.set('select', '*');
  if (query && query.order) params.set('order', query.order);
  if (query && query.limit) params.set('limit', String(query.limit));
  if (query && query.eq) for (const [k, v] of Object.entries(query.eq)) params.set(k, 'eq.' + v);
  return sb('/rest/v1/' + table + '?' + params.toString());
}

export function isSupabase() {
  return useSupabase;
}

export async function list(table, query) {
  if (!useSupabase) {
    const db = readLocal();
    let rows = (db[table] || []).slice();
    if (query && query.eq) {
      for (const [k, v] of Object.entries(query.eq)) rows = rows.filter((r) => String(r[k]) === String(v));
    }
    if (query && query.order) {
      const [col, dir] = query.order.split('.');
      rows.sort((a, b) => {
        const av = a[col];
        const bv = b[col];
        const cmp = av === bv ? 0 : (av > bv ? 1 : -1);
        return dir === 'desc' ? -cmp : cmp;
      });
    }
    if (query && query.limit) rows = rows.slice(0, query.limit);
    return rows;
  }
  return sbList(table, query);
}

export async function insert(table, row) {
  if (!useSupabase) {
    const db = readLocal();
    const record = Object.assign({ id: newId() }, row);
    db[table] = db[table] || [];
    db[table].push(record);
    writeLocal(db);
    return record;
  }
  const rows = await sb('/rest/v1/' + table, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(row)
  });
  return Array.isArray(rows) ? rows[0] : rows;
}

export async function update(table, id, patch) {
  if (!useSupabase) {
    const db = readLocal();
    const rows = db[table] || [];
    const idx = rows.findIndex((r) => String(r.id) === String(id));
    if (idx < 0) throw new Error('Запись не найдена');
    rows[idx] = Object.assign({}, rows[idx], patch, { id: rows[idx].id });
    writeLocal(db);
    return rows[idx];
  }
  const rows = await sb('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(patch)
  });
  return Array.isArray(rows) ? rows[0] : rows;
}

export async function remove(table, id) {
  if (!useSupabase) {
    const db = readLocal();
    db[table] = (db[table] || []).filter((r) => String(r.id) !== String(id));
    if (table === 'orders') db.order_items = (db.order_items || []).filter((r) => String(r.order_id) !== String(id));
    writeLocal(db);
    return true;
  }
  await sb('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
  return true;
}

export async function getSetting(key) {
  const rows = await list('settings', { eq: { key } });
  return rows.length ? rows[0].value : null;
}

export async function setSetting(key, value) {
  const rows = await list('settings', { eq: { key } });
  if (rows.length) return update('settings', rows[0].id, { value: String(value) });
  return insert('settings', { key, value: String(value) });
}

export async function uploadImage(buffer, ext, contentType) {
  const name = Date.now() + '-' + crypto.randomBytes(6).toString('hex') + '.' + ext;
  if (!useSupabase) {
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, name), buffer);
    return { path: 'uploads/' + name, url: '/assets/uploads/' + name };
  }
  await sb('/storage/v1/object/' + BUCKET + '/' + name, {
    method: 'POST',
    headers: { 'Content-Type': contentType, 'x-upsert': 'true' },
    body: buffer
  });
  return { path: name, url: SUPABASE_URL + '/storage/v1/object/public/' + BUCKET + '/' + name };
}

export async function deleteImage(imagePath) {
  if (!imagePath) return;
  const name = imagePath.startsWith('uploads/') ? imagePath.slice('uploads/'.length) : imagePath.split('/').pop();
  if (!useSupabase) {
    try { fs.unlinkSync(path.join(uploadDir, name)); } catch (_) { /* ignore */ }
    return;
  }
  try {
    await sb('/storage/v1/object/' + BUCKET + '/' + name, { method: 'DELETE' });
  } catch (_) { /* ignore */ }
}

export function publicRoot() {
  return root;
}

export function localUploadsDir() {
  return uploadDir;
}