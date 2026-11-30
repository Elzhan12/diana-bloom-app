import crypto from 'node:crypto';
import { getSetting, setSetting, list, insert, remove } from './db.js';

const SESSION_DAYS = 7;
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000;

function scrypt(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt);
  return salt + ':' + key.toString('hex');
}

export async function verifyPassword(password, stored) {
  if (!stored || stored.indexOf(':') < 0) return false;
  const [salt, hex] = stored.split(':');
  const key = await scrypt(password, salt);
  const expected = Buffer.from(hex, 'hex');
  if (expected.length !== key.length) return false;
  return crypto.timingSafeEqual(expected, key);
}

function tokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await insert('sessions', { token_hash: tokenHash(token), user_id: userId, expires_at: expires });
  return { token, expires };
}

export async function readSession(token) {
  if (!token) return null;
  const rows = await list('sessions', { eq: { token_hash: tokenHash(token) } });
  if (!rows.length) return null;
  const row = rows[0];
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await remove('sessions', row.id);
    return null;
  }
  return { id: row.id, userId: row.user_id, expiresAt: row.expires_at };
}

export async function destroySession(token) {
  if (!token) return;
  const rows = await list('sessions', { eq: { token_hash: tokenHash(token) } });
  for (const row of rows) await remove('sessions', row.id);
}

export async function destroyAllSessions() {
  const rows = await list('sessions');
  for (const row of rows) await remove('sessions', row.id);
}

export async function ensureAdminPassword() {
  const stored = await getSetting('admin_hash');
  if (stored) return true;
  const initial = process.env.ADMIN_PASSWORD || '';
  if (!initial) return false;
  await setSetting('admin_hash', await hashPassword(initial));
  await setSetting('admin_initialized', '1');
  return true;
}

export async function changePassword(currentPassword, nextPassword) {
  const stored = await getSetting('admin_hash');
  if (stored && !(await verifyPassword(currentPassword, stored))) {
    throw new Error('Текущий пароль указан неверно');
  }
  await setSetting('admin_hash', await hashPassword(nextPassword));
  await setSetting('admin_initialized', '1');
  await destroyAllSessions();
}

const attempts = new Map();

export function rateLimit(key) {
  const now = Date.now();
  const entry = attempts.get(key) || { count: 0, first: now, blockedUntil: 0 };
  if (entry.blockedUntil && entry.blockedUntil > now) {
    return { ok: false, retry: Math.ceil((entry.blockedUntil - now) / 1000) };
  }
  if (now - entry.first > BLOCK_MS) {
    entry.count = 0;
    entry.first = now;
  }
  attempts.set(key, entry);
  return { ok: true };
}

export function rateLimitFail(key) {
  const now = Date.now();
  const entry = attempts.get(key) || { count: 0, first: now, blockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= MAX_ATTEMPTS) entry.blockedUntil = now + BLOCK_MS;
  attempts.set(key, entry);
  return entry.count;
}

export function rateLimitReset(key) {
  attempts.delete(key);
}