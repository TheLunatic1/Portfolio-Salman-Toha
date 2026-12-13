import { isAuthed, sameOrigin, send, readJson } from './_lib/auth.js';
import { readProjects, writeProjects, cleanProjects, storageMode } from './_lib/store.js';

// GET  /api/projects  Public list of curated projects (hidden ones only for the signed-in admin)
// PUT  /api/projects  Replace the list (admin only)
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { projects, saved } = await readProjects();
      const authed = isAuthed(req);
      // Visitors never receive hidden projects. A hidden public repository is the
      // exception: the page must know its name to keep it off the list, and the
      // repository is public anyway.
      const visible = authed
        ? projects
        : projects.filter((project) => !project.hidden || project.source === 'github');
      return send(res, 200, { projects: visible, saved, storage: authed ? storageMode() : undefined });
    }

    if (req.method === 'PUT') {
      if (!sameOrigin(req)) return send(res, 403, { error: 'Request must come from this site' });
      if (!isAuthed(req)) return send(res, 401, { error: 'Sign in first' });
      const body = await readJson(req, 512 * 1024);
      const projects = cleanProjects(body.projects);
      await writeProjects(projects);
      return send(res, 200, { projects, saved: true });
    }

    res.setHeader('Allow', 'GET, PUT');
    return send(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    if (!error.status) console.error('Projects API error:', error);
    return send(res, error.status || 500, { error: error.status ? error.message : 'Something went wrong' });
  }
}
