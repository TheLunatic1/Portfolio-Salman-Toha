# Salman Toha — Full Stack & DevOps Engineer Portfolio

A modern, high-performance personal portfolio featuring a **Minimal Neo-Brutalism** design aesthetic, styled with **Tailwind CSS 4**, animated with **GSAP (GreenSock Animation Platform) + ScrollTrigger**, and enhanced with 3D models via **Three.js / React Three Fiber**.

**Live** → [toha.nratlabs.com](https://toha.nratlabs.com/) (mirror: [salmantoha.vercel.app](https://salmantoha.vercel.app/))

---

### Design System & Aesthetic: Minimal Neo-Brutalism
- **Philosophy**: Clean, structured layouts with subtle brutalist elements — sharp 2px dark borders, crisp hard shadows (`4px 4px 0px #000`), monospaced badge accents, and high-contrast typography (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **Color Palette**: Professional cream/off-white (`#F6F7F9`) and dark slate (`#0B0F17`) themes, paired with electric indigo (`#4F46E5`), sharp amber (`#F59E0B`), and cyber emerald (`#10B981`) accents.
- **Theme Support**: Built-in instant Light / Dark mode toggle with persistent state.

---

### Core Skill Categories
1. **Frontend Development**: React, Next.js, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, GSAP & Framer Motion, Three.js.
2. **Backend, Data & Systems**: Node.js, Express.js, Rust, Tokio, Axum, SQLx, PostgreSQL, Prisma, MongoDB, Redis / Valkey, JWT authentication, Stripe.
4. **Mobile & Desktop Apps**: React Native, Expo, native Rust desktop apps, Electron.js (earlier work).
5. **DevOps & Infrastructure**: Docker, Docker Compose, GitHub Actions CI/CD, Linux, Proxmox, Nginx, Caddy, Cloudflare Tunnels, Tailscale, ZeroTier.
6. **AI & Automation**: n8n, MCP servers, OpenAI API.
7. **Computer Science & Languages**: C, C++, Python, Java, problem solving / DSA, IoT & Arduino.
8. **Leadership**: Team leadership, client handling, planning and communication.

---

### Tech Stack
- **Framework**: Vite 7 + React 19
- **Styling**: Tailwind CSS 4 + Custom Minimal Neo-Brutalist CSS Tokens
- **Animations**: GSAP 3 (GreenSock) + ScrollTrigger + @gsap/react
- **3D Graphics**: Three.js + @react-three/fiber + @react-three/drei
- **Icons**: React Icons (`react-icons/si`, `react-icons/fa6`, `react-icons/fi`)
- **Typewriter**: `react-type-animation`
- **Deployment**: Vercel (static build, plus functions in `api/` for the sitemap, robots.txt and the projects admin)

---

### How the Projects section gets its data
No GitHub token is used anywhere in this site.

- **Client and private work** is edited in the admin panel at `/admin` (add, edit, reorder, hide, upload screenshots). Until something is saved there, the starting list in `src/data/projects.js` is shown.
- **Admin setup on Vercel**: set an `ADMIN_PASSWORD` environment variable (12+ characters) and connect a public Vercel Blob store to the project, which adds `BLOB_STORE_ID` (or `BLOB_READ_WRITE_TOKEN` on older setups) automatically. Saved projects and uploaded images live in that store.
- **Contact form**: messages sent from the site are stored encrypted and read under "Messages" in the admin panel. The encryption key comes from `ADMIN_PASSWORD`, so changing that password makes older messages unreadable.
- **Two-step sign-in (optional)**: the "Security" tab in the admin panel walks through it. It is switched on by an `ADMIN_TOTP_SECRET` environment variable.
- **Admin on your own machine**: `npm run dev`, open `/admin`, and sign in with the password in `.env.local`. Changes are saved to the git-ignored `.data/` folder.
- **Public repositories** are read in the browser from GitHub's public API (`src/lib/github.js`). Forks and repositories without a description are skipped, so give a repo a description on GitHub to make it appear.
- A curated entry with a `repo` name replaces the auto-synced card for that repository and picks up its live star count.

---

### Project Structure

```
src/
├── main.jsx                    Entry point
├── App.jsx                     Root layout & ThemeProvider
├── index.css                   Neo-Brutalist CSS design system & tokens
├── context/
│   └── ThemeContext.jsx        Light / Dark Neo-Brutalist theme context
├── data/
│   └── projects.js             Curated client, private and featured projects
├── lib/
│   ├── github.js               Public GitHub API fetcher merged with the curated list
│   └── gsap.js                 GSAP & ScrollTrigger setup and helpers
└── components/
    ├── Navbar.jsx              Floating Neo-Brutalist header & theme switch
    ├── Hero.jsx                Greeting, typed roles, credentials, stats, avatar
    ├── Experience/
    │   └── Experience.jsx      Career & infrastructure journey timeline
    ├── Projects/
    │   ├── Projects.jsx        Filtered project grid + GSAP ScrollTrigger
    │   ├── ProjectCard.jsx     Interactive project cards with previews
    │   └── SkeletonCard.jsx    Neo-brutalist loading placeholder
    ├── Skills/
    │   └── Skills.jsx          DevOps, Web, Mobile, CS & Soft Skills showcase
    ├── Local3D.jsx             Three.js 3D model viewer in neo-brutalist container
    ├── Contact/
    │   └── Contact.jsx         Copy-to-clipboard, direct contact cards, socials
    └── Footer.jsx              Neo-brutalist footer, status ticker, back-to-top
```

---

### Getting Started

```bash
# Clone repository
git clone https://github.com/TheLunatic1/Portfolio-Salman-Toha.git
cd Portfolio-Salman-Toha

# Install dependencies
npm install

# Start local development server
npm run dev

# Build production bundle
npm run build

# Run linter
npm run lint
```

---

© Salman Toha. Crafted with precision, high performance, and passion.
