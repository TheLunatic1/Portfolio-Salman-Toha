import { curatedProjects } from '../src/data/projects.js';

// Plain-HTML version of the page's key facts, placed inside #root at build time.
// Search engines and link previews read it straight from the HTML without
// running JavaScript; React replaces it as soon as the app starts.
//
// Keep the profile text below in step with Hero.jsx and Experience.jsx.

const profile = {
  name: 'Salman Toha',
  role: 'Full Stack & DevOps Engineer · Co-Founder of NRAT Labs',
  summary:
    'Co-founder of NRAT Labs, an engineering studio shipping production web platforms for clients. I build full-stack products with React, Next.js and Node.js, native desktop and server software in Rust, and the Docker and CI/CD infrastructure they run on. Based in Dhaka, Bangladesh.',
  experience: [
    ['Co-Founder · Full-Stack, DevOps & Automation Lead', 'NRAT Labs', '2026 — Present'],
    ['Executive Frontend', 'Pixelora Studio', 'Apr 2026 — Dec 2026'],
    ['Self-Hosted Infrastructure & CI/CD', 'Custom HomeLab Server', '2023 — Present'],
    ['Full Stack, Rust & Cross-Platform Developer', 'Independent & Open Source', '2022 — Present'],
    ['BSc in Computer Science & Engineering', 'Daffodil International University', '2022 — 2026'],
  ],
  links: [
    ['GitHub', 'https://github.com/TheLunatic1'],
    ['LinkedIn', 'https://www.linkedin.com/in/salman-toha/'],
    ['NRAT Labs', 'https://www.nratlabs.com/'],
    ['Email', 'mailto:ishrak1846@gmail.com'],
  ],
};

const escape = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function seoFallbackHtml() {
  const projects = curatedProjects
    .filter((project) => !project.hidden)
    .map((project) => {
      const url = project.homepage || project.html_url;
      const title = url ? `<a href="${escape(url)}">${escape(project.name)}</a>` : escape(project.name);
      return `<li><strong>${title}</strong>: ${escape(project.description)}</li>`;
    })
    .join('');
  const experience = profile.experience
    .map(([role, place, period]) => `<li><strong>${escape(role)}</strong>, ${escape(place)} (${escape(period)})</li>`)
    .join('');
  const links = profile.links.map(([label, url]) => `<a href="${escape(url)}">${escape(label)}</a>`).join(' · ');

  return [
    '<main style="max-width:760px;margin:0 auto;padding:12vh 20px 60px;line-height:1.6">',
    `<h1 style="font-size:2.5rem;font-weight:800;margin:0 0 4px">${escape(profile.name)}</h1>`,
    `<p style="font-weight:700;margin:0 0 16px">${escape(profile.role)}</p>`,
    `<p>${escape(profile.summary)}</p>`,
    `<h2 style="font-size:1.25rem;font-weight:700;margin:28px 0 8px">Experience</h2><ul>${experience}</ul>`,
    `<h2 style="font-size:1.25rem;font-weight:700;margin:28px 0 8px">Projects</h2><ul>${projects}</ul>`,
    `<h2 style="font-size:1.25rem;font-weight:700;margin:28px 0 8px">Contact</h2><p>${links}</p>`,
    '</main>',
  ].join('');
}
