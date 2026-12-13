import { sameOrigin, send, readJson, rateLimited } from './_lib/auth.js';
import { saveMessage, countMessages, MAX_MESSAGES } from './_lib/store.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function field(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

// POST /api/contact  { name, email, message }  Public contact form.
// Messages are read in the admin panel (/admin).
export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(res, 405, { error: 'Method not allowed' });
    }
    if (!sameOrigin(req)) return send(res, 403, { error: 'Request must come from this site' });
    if (rateLimited(req, 'contact', 3, 10 * 60 * 1000)) {
      return send(res, 429, { error: 'Too many messages. Please try again later or use email.' });
    }

    const body = await readJson(req, 16 * 1024);
    // "website" is a hidden field people never see; only bots fill it in.
    if (field(body.website, 200)) return send(res, 200, { ok: true });

    const name = field(body.name, 80);
    const email = field(body.email, 120);
    const message = field(body.message, 3000);
    if (!name) return send(res, 400, { error: 'Please enter your name' });
    if (!EMAIL.test(email)) return send(res, 400, { error: 'Please enter a valid email address' });
    if (message.length < 10) return send(res, 400, { error: 'Please write a slightly longer message' });

    if ((await countMessages()) >= MAX_MESSAGES) {
      return send(res, 503, { error: 'The inbox is full right now. Please use email instead.' });
    }
    await saveMessage({ name, email, message });
    return send(res, 200, { ok: true });
  } catch (error) {
    if (!error.status) console.error('Contact API error:', error);
    return send(res, error.status || 500, {
      error: error.status ? 'The form is unavailable right now. Please use email instead.' : 'Something went wrong. Please use email instead.',
    });
  }
}
