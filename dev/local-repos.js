/* global process */
import { promises as fs } from 'node:fs';
import path from 'node:path';

// Local-only helper for the admin panel: lists the project folders that sit
// next to this repository on your computer, so a private or client project can
// be added to the portfolio without typing it in and without any GitHub access.
// It only runs under `npm run dev` / `npm run preview`; it is never deployed.

const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'target', 'out', '.claude', '.vscode']);

const TOPIC_BY_DEPENDENCY = {
  next: 'nextjs', react: 'react', 'react-native': 'react-native', expo: 'expo', express: 'express',
  mongoose: 'mongodb', '@prisma/client': 'prisma', stripe: 'stripe', tailwindcss: 'tailwindcss',
  '@neondatabase/serverless': 'postgresql', pg: 'postgresql', openai: 'openai', 'socket.io': 'socketio',
  electron: 'electron', vite: 'vite', zustand: 'zustand', gsap: 'gsap', three: 'threejs',
};
const TOPIC_BY_CRATE = { tokio: 'tokio', axum: 'axum', sqlx: 'sqlx', iced: 'iced', egui: 'egui', eframe: 'egui', ratatui: 'ratatui', tauri: 'tauri' };

async function readText(file) {
  try {
    return await fs.readFile(file, 'utf8');
  } catch {
    return null;
  }
}

async function subfolders(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries.filter((e) => e.isDirectory() && !SKIP.has(e.name) && !e.name.startsWith('.')).map((e) => path.join(dir, e.name));
  } catch {
    return [];
  }
}

function firstParagraph(readme) {
  if (!readme) return '';
  for (const raw of readme.split(/\r?\n/)) {
    const line = raw.trim();
    // Skip headings, badges, HTML, tables, quotes and code fences.
    if (!line || /^(#|<|!\[|\[!\[|\||>|```|---|===)/.test(line)) continue;
    return line.replace(/[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').slice(0, 300);
  }
  return '';
}

async function inspect(folder) {
  // A project is either the folder itself or a set of parts one level down (front / back).
  const parts = [folder, ...(await subfolders(folder))];
  const topics = new Set();
  const languages = new Set();
  let description = '';
  let found = false;

  for (const part of parts) {
    const pkgText = await readText(path.join(part, 'package.json'));
    if (pkgText) {
      found = true;
      try {
        const pkg = JSON.parse(pkgText);
        const deps = { ...pkg.dependencies, ...pkg.devDependencies };
        for (const name of Object.keys(deps)) if (TOPIC_BY_DEPENDENCY[name]) topics.add(TOPIC_BY_DEPENDENCY[name]);
        languages.add(deps.typescript ? 'TypeScript' : 'JavaScript');
        if (!description && typeof pkg.description === 'string') description = pkg.description.trim();
      } catch {
        // Ignore unreadable manifests.
      }
    }
    const cargo = await readText(path.join(part, 'Cargo.toml'));
    if (cargo) {
      found = true;
      languages.add('Rust');
      topics.add('rust');
      for (const [crate, topic] of Object.entries(TOPIC_BY_CRATE)) {
        if (new RegExp(`^${crate}\\s*=`, 'm').test(cargo)) topics.add(topic);
      }
    }
    if (await readText(path.join(part, 'pubspec.yaml'))) {
      found = true;
      languages.add('Dart');
      topics.add('flutter');
    }
    if (!description) description = firstParagraph(await readText(path.join(part, 'README.md')));
  }
  if (!found) return null;

  const language = languages.has('Rust') ? 'Rust' : languages.has('TypeScript') ? 'TypeScript' : [...languages][0] || null;
  const categories = [];
  if (topics.has('react-native') || topics.has('expo') || topics.has('flutter')) categories.push('mobile');
  if (language === 'Rust') categories.push('systems');
  if (categories.length === 0 || topics.has('nextjs') || topics.has('express')) categories.push('web');

  return {
    folder: path.basename(folder),
    name: path.basename(folder).replace(/[-_]+/g, ' ').trim(),
    description: description.slice(0, 400),
    language,
    topics: [...topics].slice(0, 8),
    categories,
  };
}

export async function scanLocalRepos() {
  const root = process.env.LOCAL_REPOS_DIR || path.resolve(process.cwd(), '..');
  const here = path.resolve(process.cwd());
  const folders = (await subfolders(root)).filter((folder) => path.resolve(folder) !== here);
  const results = await Promise.all(folders.map(inspect));
  return { root, repos: results.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name)) };
}
