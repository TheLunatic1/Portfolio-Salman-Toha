/* global Buffer */
import {
  adminConfigured, checkPassword, createSessionToken, isAuthed, sameOrigin,
  sessionCookie, tooManyAttempts, send, readJson, queryParam, twoStepEnabled, newTotpSecret, checkTotp,
} from './_lib/auth.js';
import { saveImage, storageMode, listMessages, deleteMessage } from './_lib/store.js';

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

// Only real images are accepted: the type is decided from the file's first bytes,
// not from what the browser claims.
function detectImage(buffer) {
  if (buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return { extension: 'webp', contentType: 'image/webp' };
  }
  if (buffer.length > 8 && buffer[0] === 0x89 && buffer.toString('ascii', 1, 4) === 'PNG') {
    return { extension: 'png', contentType: 'image/png' };
  }
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: 'jpg', contentType: 'image/jpeg' };
  }
  return null;
}

// GET  /api/admin?action=session         Is the admin signed in?
// POST /api/admin?action=login           { password, code? }
// POST /api/admin?action=logout
// POST /api/admin?action=upload          { data: base64 image }      (admin only)
// GET  /api/admin?action=messages        Contact form inbox          (admin only)
// POST /api/admin?action=message-delete  { id }                      (admin only)
// GET  /api/admin?action=totp-new        A fresh two-step secret     (admin only)
// POST /api/admin?action=totp-check      { secret, code } test a code (admin only)
export default async function handler(req, res) {
  const action = queryParam(req, 'action');
  try {
    if (req.method === 'GET' && action === 'session') {
      const authed = isAuthed(req);
      return send(res, 200, {
        authed,
        configured: adminConfigured(),
        twoStep: twoStepEnabled(),
        storage: authed ? storageMode() : undefined,
      });
    }

    if (req.method === 'GET' && action === 'messages') {
      if (!isAuthed(req)) return send(res, 401, { error: 'Sign in first' });
      return send(res, 200, await listMessages());
    }

    if (req.method === 'GET' && action === 'totp-new') {
      if (!isAuthed(req)) return send(res, 401, { error: 'Sign in first' });
      const secret = newTotpSecret();
      return send(res, 200, {
        secret,
        uri: `otpauth://totp/Portfolio%20Admin?secret=${secret}&issuer=Portfolio%20Admin&algorithm=SHA1&digits=6&period=30`,
      });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return send(res, 405, { error: 'Method not allowed' });
    }
    if (!sameOrigin(req)) return send(res, 403, { error: 'Request must come from this site' });

    if (action === 'login') {
      if (!adminConfigured()) {
        return send(res, 503, { error: 'Admin sign-in is not set up. Set ADMIN_PASSWORD (12+ characters).' });
      }
      if (tooManyAttempts(req)) return send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
      const body = await readJson(req, 4 * 1024);
      if (!(await checkPassword(req, body.password, body.code))) {
        return send(res, 401, { error: twoStepEnabled() ? 'Wrong password or code' : 'Wrong password' });
      }
      res.setHeader('Set-Cookie', sessionCookie(req, createSessionToken()));
      return send(res, 200, { authed: true, storage: storageMode() });
    }

    if (action === 'logout') {
      res.setHeader('Set-Cookie', sessionCookie(req, null));
      return send(res, 200, { authed: false });
    }

    if (action === 'upload') {
      if (!isAuthed(req)) return send(res, 401, { error: 'Sign in first' });
      const body = await readJson(req, Math.ceil(MAX_IMAGE_BYTES * 1.4));
      const buffer = Buffer.from(String(body.data || ''), 'base64');
      if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
        return send(res, 400, { error: 'Image is empty or larger than 3 MB' });
      }
      const kind = detectImage(buffer);
      if (!kind) return send(res, 400, { error: 'Only WebP, PNG or JPEG images are accepted' });
      const url = await saveImage(buffer, kind.extension, kind.contentType);
      return send(res, 200, { url });
    }

    if (action === 'message-delete') {
      if (!isAuthed(req)) return send(res, 401, { error: 'Sign in first' });
      const body = await readJson(req, 1024);
      await deleteMessage(body.id);
      return send(res, 200, { ok: true });
    }

    if (action === 'totp-check') {
      if (!isAuthed(req)) return send(res, 401, { error: 'Sign in first' });
      const body = await readJson(req, 1024);
      const secret = String(body.secret || '').toUpperCase();
      if (!/^[A-Z2-7]{16,64}$/.test(secret)) return send(res, 400, { error: 'Invalid secret' });
      return send(res, 200, { ok: checkTotp(body.code, secret) });
    }

    return send(res, 404, { error: 'Unknown action' });
  } catch (error) {
    if (!error.status) console.error('Admin API error:', error);
    return send(res, error.status || 500, { error: error.status ? error.message : 'Something went wrong' });
  }
}
