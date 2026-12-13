/* global process, Buffer */
import crypto from 'node:crypto';

// Admin sign-in for the portfolio. One secret is needed: the ADMIN_PASSWORD
// environment variable (12+ characters). No GitHub token is involved.

const COOKIE_NAME = 'portfolio_admin';
const SESSION_HOURS = 12;
const MAX_FAILURES = 5;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

const failures = new Map();

function sessionKey() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12) return null;
  // Derived from the password (and the two-step secret, when set), so changing
  // either one signs everyone out.
  return crypto.createHmac('sha256', password).update(`portfolio-admin-session-v1:${totpSecret() || ''}`).digest();
}

// ---- Two-step sign-in (authenticator app codes, RFC 6238) -------------------
// Turned on by setting ADMIN_TOTP_SECRET to a base32 secret.

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
let lastUsedStep = 0;

function totpSecret() {
  const secret = String(process.env.ADMIN_TOTP_SECRET || '').replace(/[\s=-]/g, '').toUpperCase();
  return /^[A-Z2-7]{16,}$/.test(secret) ? secret : null;
}

export function twoStepEnabled() {
  return totpSecret() !== null;
}

export function newTotpSecret() {
  const bytes = crypto.randomBytes(20);
  let bits = '';
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0');
  let secret = '';
  for (let i = 0; i < bits.length; i += 5) secret += BASE32[parseInt(bits.slice(i, i + 5), 2)];
  return secret;
}

function base32Decode(secret) {
  let bits = '';
  for (const char of secret) bits += BASE32.indexOf(char).toString(2).padStart(5, '0');
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function totpAt(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = crypto.createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const number = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(number).padStart(6, '0');
}

// Accepts the current code and the ones just before and after it (clock drift).
// A code that was already used cannot be used again.
export function checkTotp(code, secret = totpSecret(), now = Date.now()) {
  const candidate = String(code || '').replace(/\s/g, '');
  if (!secret || !/^\d{6}$/.test(candidate)) return false;
  const current = Math.floor(now / 30000);
  for (const step of [current - 1, current, current + 1]) {
    if (step > lastUsedStep && safeEqual(candidate, totpAt(secret, step))) {
      lastUsedStep = step;
      return true;
    }
  }
  return false;
}

export function adminConfigured() {
  return sessionKey() !== null;
}

function sign(payload, key) {
  return crypto.createHmac('sha256', key).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const left = crypto.createHash('sha256').update(String(a)).digest();
  const right = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(left, right);
}

export function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

export function tooManyAttempts(req) {
  const entry = failures.get(clientIp(req));
  if (!entry) return false;
  if (Date.now() - entry.first > FAILURE_WINDOW_MS) {
    failures.delete(clientIp(req));
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(req) {
  const ip = clientIp(req);
  const entry = failures.get(ip);
  if (!entry || Date.now() - entry.first > FAILURE_WINDOW_MS) {
    failures.set(ip, { first: Date.now(), count: 1 });
  } else {
    entry.count += 1;
  }
}

export async function checkPassword(req, candidate, code) {
  const password = process.env.ADMIN_PASSWORD;
  if (!adminConfigured()) return false;
  const passwordOk = typeof candidate === 'string' && safeEqual(candidate, password);
  // The code is only checked once the password is right, so a wrong password
  // never burns a valid code.
  const ok = passwordOk && (!twoStepEnabled() || checkTotp(code));
  if (!ok) {
    recordFailure(req);
    await new Promise((resolve) => setTimeout(resolve, 700));
  } else {
    failures.delete(clientIp(req));
  }
  return ok;
}

export function createSessionToken() {
  const key = sessionKey();
  const expires = String(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  return `${expires}.${sign(expires, key)}`;
}

function readCookie(req, name) {
  const header = String(req.headers.cookie || '');
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return null;
}

export function isAuthed(req) {
  const key = sessionKey();
  const token = readCookie(req, COOKIE_NAME);
  if (!key || !token) return false;
  const [expires, signature] = token.split('.');
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(expires, key))) return false;
  return Number(expires) > Date.now();
}

function requestHost(req) {
  return String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
}

function isLocalHost(req) {
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(requestHost(req));
}

export function sessionCookie(req, token) {
  const maxAge = token ? SESSION_HOURS * 60 * 60 : 0;
  const secure = isLocalHost(req) ? '' : '; Secure';
  return `${COOKIE_NAME}=${token || ''}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

// Requests that change anything must come from this site's own pages.
export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host.toLowerCase() === requestHost(req);
  } catch {
    return false;
  }
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export async function readJson(req, maxBytes) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return JSON.parse(req.body);
    if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString('utf8'));
    return req.body;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw Object.assign(new Error('Request body is too large'), { status: 413 });
    chunks.push(chunk);
  }
  if (size === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function queryParam(req, name) {
  return new URL(req.url, 'http://local').searchParams.get(name);
}

// A small per-visitor limiter for public endpoints such as the contact form.
const hits = new Map();
export function rateLimited(req, bucket, max, windowMs) {
  const key = `${bucket}:${clientIp(req)}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}
