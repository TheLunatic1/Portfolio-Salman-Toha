/* global process, Buffer */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { curatedProjects } from '../../src/data/projects.js';

// Where admin edits are kept:
//   - On Vercel: a public Vercel Blob store connected to the project. Vercel
//     then provides BLOB_STORE_ID (the store signs requests with the project's
//     own identity, no stored key) or, on older setups, BLOB_READ_WRITE_TOKEN.
//   - On your own machine: plain files under .data/ (ignored by git).
// Until something is saved, the list in src/data/projects.js is used.

const BLOB_KEY = 'portfolio/projects.json';
const LOCAL_DIR = path.join(process.cwd(), '.data');
const LOCAL_FILE = path.join(LOCAL_DIR, 'projects.json');
export const LOCAL_UPLOADS = path.join(LOCAL_DIR, 'uploads');

export function storageMode() {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return 'blob';
  if (!process.env.VERCEL) return 'file';
  return 'none';
}

export async function readProjects() {
  const mode = storageMode();
  try {
    if (mode === 'blob') {
      const { list } = await import('@vercel/blob');
      const { blobs } = await list({ prefix: BLOB_KEY, limit: 1 });
      if (blobs.length > 0) {
        const stamp = new Date(blobs[0].uploadedAt).getTime();
        const response = await fetch(`${blobs[0].url}?v=${stamp}`, { cache: 'no-store' });
        if (response.ok) return { projects: await response.json(), saved: true };
      }
    } else if (mode === 'file') {
      const text = await fs.readFile(LOCAL_FILE, 'utf8');
      return { projects: JSON.parse(text), saved: true };
    }
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Could not read saved projects:', error);
  }
  return { projects: curatedProjects, saved: false };
}

export async function writeProjects(projects) {
  const mode = storageMode();
  const body = JSON.stringify(projects, null, 2);
  if (mode === 'blob') {
    const { put } = await import('@vercel/blob');
    await put(BLOB_KEY, body, {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    return;
  }
  if (mode === 'file') {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(LOCAL_FILE, body, 'utf8');
    return;
  }
  throw Object.assign(new Error('No storage is connected. Add a Vercel Blob store to this project.'), { status: 503 });
}

export async function saveImage(buffer, extension, contentType) {
  const name = `${crypto.randomBytes(8).toString('hex')}.${extension}`;
  const mode = storageMode();
  if (mode === 'blob') {
    const { put } = await import('@vercel/blob');
    const blob = await put(`portfolio/images/${name}`, buffer, { access: 'public', contentType });
    return blob.url;
  }
  if (mode === 'file') {
    await fs.mkdir(LOCAL_UPLOADS, { recursive: true });
    await fs.writeFile(path.join(LOCAL_UPLOADS, name), buffer);
    return `/uploads/${name}`;
  }
  throw Object.assign(new Error('No storage is connected. Add a Vercel Blob store to this project.'), { status: 503 });
}

const CATEGORIES = ['client', 'opensource', 'web', 'systems', 'mobile'];

function text(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function webUrl(value) {
  const url = text(value, 500);
  if (!url) return null;
  return /^https?:\/\//i.test(url) ? url : null;
}

function imageUrl(value) {
  const url = text(value, 500);
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  // Site-relative paths such as /projects/shot.webp
  return /^\/[\w\-./]+$/.test(url) && !url.startsWith('//') ? url : null;
}

// Everything the admin sends is rebuilt field by field, so nothing unexpected
// (scripts in links, oversized text, unknown fields) reaches the public page.
export function cleanProjects(input) {
  if (!Array.isArray(input)) throw Object.assign(new Error('Expected a list of projects'), { status: 400 });
  if (input.length > 300) throw Object.assign(new Error('Too many projects (limit 300)'), { status: 400 });

  const seen = new Set();
  return input.map((item, index) => {
    // A public GitHub repository placed in the list: only its position, visibility
    // and Featured badge are stored. Its details are read from GitHub.
    if (item?.source === 'github') {
      const repo = text(item?.repo, 100).replace(/[^\w.-]/g, '');
      if (!repo) throw Object.assign(new Error(`Entry ${index + 1} is missing its repository name`), { status: 400 });
      let id = `gh-${repo.toLowerCase()}`;
      if (seen.has(id)) id = `gh-${crypto.randomBytes(5).toString('hex')}`;
      seen.add(id);
      return { id, source: 'github', repo, name: repo, hidden: Boolean(item?.hidden), featured: item?.featured === true };
    }

    const name = text(item?.name, 80);
    if (!name) throw Object.assign(new Error(`Project ${index + 1} needs a name`), { status: 400 });

    let id = text(item?.id, 60).replace(/[^\w-]/g, '');
    if (!id || seen.has(id)) id = `project-${crypto.randomBytes(5).toString('hex')}`;
    seen.add(id);

    const topics = (Array.isArray(item?.topics) ? item.topics : [])
      .map((topic) => text(topic, 30).toLowerCase().replace(/\s+/g, '-'))
      .filter(Boolean)
      .slice(0, 8);

    const categories = (Array.isArray(item?.categories) ? item.categories : []).filter((c) => CATEGORIES.includes(c));

    return {
      id,
      repo: text(item?.repo, 100).replace(/[^\w.-]/g, '') || null,
      name,
      description: text(item?.description, 400),
      topics,
      language: text(item?.language, 30) || null,
      homepage: webUrl(item?.homepage),
      html_url: webUrl(item?.html_url),
      image: imageUrl(item?.image),
      private: Boolean(item?.private),
      client: text(item?.client, 60) || null,
      categories,
      featured: item?.featured !== false,
      hidden: Boolean(item?.hidden),
    };
  });
}

// ---- Contact form messages ---------------------------------------------------
// Messages hold visitors' names and email addresses, so each one is encrypted
// (AES-256-GCM) before it is stored. The key is derived from ADMIN_PASSWORD:
// changing that password makes older messages unreadable.

const MESSAGE_PREFIX = 'portfolio/messages/';
const LOCAL_MESSAGES = path.join(LOCAL_DIR, 'messages');
const MESSAGE_ID = /^[0-9a-z]{9}-[0-9a-f]{16}$/;
export const MAX_MESSAGES = 300;

function messageKey() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12) {
    throw Object.assign(new Error('The contact form is not set up yet'), { status: 503 });
  }
  return crypto.createHmac('sha256', password).update('portfolio-messages-v1').digest();
}

function encrypt(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', messageKey(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return JSON.stringify({ v: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') });
}

function decrypt(text) {
  const box = JSON.parse(text);
  const decipher = crypto.createDecipheriv('aes-256-gcm', messageKey(), Buffer.from(box.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(box.tag, 'base64'));
  const data = Buffer.concat([decipher.update(Buffer.from(box.data, 'base64')), decipher.final()]);
  return JSON.parse(data.toString('utf8'));
}

function noStorage() {
  return Object.assign(new Error('No storage is connected. Add a Vercel Blob store to this project.'), { status: 503 });
}

export async function countMessages() {
  const mode = storageMode();
  if (mode === 'blob') {
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: MESSAGE_PREFIX, limit: MAX_MESSAGES + 1 });
    return blobs.length;
  }
  if (mode === 'file') {
    try {
      return (await fs.readdir(LOCAL_MESSAGES)).length;
    } catch {
      return 0;
    }
  }
  throw noStorage();
}

export async function saveMessage(message) {
  const id = `${Date.now().toString(36).padStart(9, '0')}-${crypto.randomBytes(8).toString('hex')}`;
  const body = encrypt({ ...message, id, at: new Date().toISOString() });
  const mode = storageMode();
  if (mode === 'blob') {
    const { put } = await import('@vercel/blob');
    await put(`${MESSAGE_PREFIX}${id}.json`, body, { access: 'public', contentType: 'application/json', addRandomSuffix: false });
    return id;
  }
  if (mode === 'file') {
    await fs.mkdir(LOCAL_MESSAGES, { recursive: true });
    await fs.writeFile(path.join(LOCAL_MESSAGES, `${id}.json`), body, 'utf8');
    return id;
  }
  throw noStorage();
}

export async function listMessages() {
  const mode = storageMode();
  let raw = [];
  if (mode === 'blob') {
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: MESSAGE_PREFIX, limit: MAX_MESSAGES });
    raw = await Promise.all(
      blobs.map(async (blob) => {
        const response = await fetch(blob.url, { cache: 'no-store' });
        return response.ok ? response.text() : null;
      })
    );
  } else if (mode === 'file') {
    try {
      const names = await fs.readdir(LOCAL_MESSAGES);
      raw = await Promise.all(names.map((name) => fs.readFile(path.join(LOCAL_MESSAGES, name), 'utf8')));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  } else {
    return { messages: [], unreadable: 0 };
  }

  const messages = [];
  let unreadable = 0;
  for (const text of raw) {
    try {
      messages.push(decrypt(text));
    } catch {
      // Written under an older password, or damaged.
      unreadable += 1;
    }
  }
  messages.sort((a, b) => (a.id < b.id ? 1 : -1));
  return { messages, unreadable };
}

export async function deleteMessage(id) {
  if (!MESSAGE_ID.test(String(id))) throw Object.assign(new Error('Unknown message'), { status: 400 });
  const mode = storageMode();
  if (mode === 'blob') {
    const { list, del } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: `${MESSAGE_PREFIX}${id}.json`, limit: 1 });
    if (blobs.length > 0) await del(blobs[0].url);
    return;
  }
  if (mode === 'file') {
    await fs.rm(path.join(LOCAL_MESSAGES, `${id}.json`), { force: true });
    return;
  }
  throw noStorage();
}
