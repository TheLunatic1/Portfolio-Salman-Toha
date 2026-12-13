// Starting list of curated projects.
//
// Client and private work is listed by hand because its source code is not public.
// This file is what the site shows until something is saved in the admin panel
// (/admin); after that the saved list is used instead. Nothing here needs a
// GitHub token: public repositories are read from GitHub's public API in
// src/lib/github.js and merged with this list.
//
// Fields:
//   name         Title shown on the card
//   description  One or two sentences
//   topics       Up to four are shown as tags
//   language     Main language shown in the card footer
//   homepage     Live URL (optional)
//   html_url     Public repository URL, or null when the source is private
//   image        Path under /public (optional)
//   private      true when the source code is not public
//   client       Who it was built with or for (optional)
//   categories   Any of: "client", "opensource", "web", "systems", "mobile"
//   featured     false to drop the "Featured" badge (default true)
//   hidden       true to keep it out of the public site

export const curatedProjects = [
  {
    id: "curated-glyph",
    repo: "Glyph",
    name: "Glyph",
    description:
      "Open-source SSH client, SFTP browser and tunnel manager with an encrypted credential vault and a built-in MCP server. Rewritten from Electron to native Rust.",
    topics: ["rust", "iced", "tokio", "ssh", "mcp"],
    language: "Rust",
    homepage: null,
    html_url: "https://github.com/TheLunatic1/Glyph",
    image: "/projects/glyph.webp",
    private: false,
    categories: ["opensource", "systems"],
  },
  {
    id: "curated-cuply",
    name: "Cuply",
    description:
      "Café discovery and listing platform for Australia: cafés build their own menu and specials pages, and customers search by state and suburb.",
    topics: ["nextjs", "typescript", "postgresql", "marketplace"],
    language: "TypeScript",
    homepage: "https://cuply.com.au/",
    html_url: null,
    image: "/projects/cuply.webp",
    private: true,
    client: "NRAT Labs",
    categories: ["client", "web"],
  },
  {
    id: "curated-prestige-hcs",
    name: "Prestige Health Care Services",
    description:
      "Home-care portal for an Ohio nursing provider: structured care guides, case-manager referral intake and generated PDF documents.",
    topics: ["react", "typescript", "express", "prisma"],
    language: "TypeScript",
    homepage: "https://prestigehcs.com/",
    html_url: null,
    image: "/projects/prestige.webp",
    private: true,
    client: "NRAT Labs",
    categories: ["client", "web"],
  },
  {
    id: "curated-1of1hx",
    name: "1of1hx",
    description:
      "Provenance vault for collectibles and heirlooms. Each item keeps a timeline of photos, documents and ownership transfers, with QR lookup and Stripe checkout.",
    topics: ["nextjs", "typescript", "prisma", "stripe"],
    language: "TypeScript",
    homepage: "https://1of1hx.com/",
    html_url: null,
    image: "/projects/1of1hx.webp",
    private: true,
    client: "NRAT Labs",
    categories: ["client", "web"],
  },
  {
    id: "curated-elite-teen",
    name: "Elite Teen Counseling",
    description:
      "Practice website and admin portal for a California counseling practice, with consultation booking, email workflows and an analytics dashboard.",
    topics: ["nextjs", "typescript", "express", "mongodb"],
    language: "TypeScript",
    homepage: "https://eliteteencounseling.com/",
    html_url: null,
    image: "/projects/elite-teen.webp",
    private: true,
    client: "NRAT Labs",
    categories: ["client", "web"],
  },
  {
    id: "curated-procrastinating",
    name: "Procrastinating.com",
    description:
      "Digital gifting storefront that generates personalised AI articles and certificates, with live reveal previews and Stripe checkout.",
    topics: ["react", "express", "mongodb", "openai"],
    language: "JavaScript",
    homepage: "https://procrastinating.com/",
    html_url: null,
    image: "/projects/procrastinating.webp",
    private: true,
    client: "NRAT Labs",
    categories: ["client", "web"],
  },
  {
    id: "curated-house-and-paw",
    name: "House & Paw",
    description:
      "Pet and house-sitting marketplace for South Africa with verified sitter badges, city and pet-experience search, and private in-app messaging.",
    topics: ["marketplace", "verification", "search", "messaging"],
    language: null,
    homepage: "https://houseandpaw.co.za/",
    html_url: null,
    image: "/projects/houseandpaw.webp",
    private: true,
    client: "NRAT Labs",
    categories: ["client", "web"],
  },
  {
    id: "curated-wawa-salon",
    name: "Wawa Hair Salon & Nails Spa",
    description:
      "Website and operations platform for a salon in Chiang Mai: six languages including right-to-left Arabic, a three-step booking engine, and an owner admin panel for appointments, services, gallery and reviews.",
    topics: ["nextjs", "typescript", "sqlite", "docker"],
    language: "TypeScript",
    homepage: null,
    html_url: null,
    image: null,
    private: true,
    categories: ["client", "web"],
  },
  {
    id: "curated-arch-tuhin",
    name: "Md. Tuhin: Architect Portfolio & CMS",
    description:
      "Portfolio site for an architect and interior designer with a full admin panel: projects with photo galleries, services, skills, testimonials and a client inquiry inbox.",
    topics: ["nextjs", "typescript", "postgresql", "tailwindcss"],
    language: "TypeScript",
    homepage: null,
    html_url: null,
    image: null,
    private: true,
    categories: ["client", "web"],
  },
  {
    id: "curated-lsi-resume",
    name: "LSI Resume",
    description:
      "Landing site for the LSI Resume service by English ABCD, in five languages with right-to-left support, statically pre-rendered and deployed on Cloudflare Pages.",
    topics: ["nextjs", "typescript", "i18n", "cloudflare"],
    language: "TypeScript",
    homepage: "https://resume.englishabcd.com/",
    html_url: null,
    image: "/projects/lsi-resume.jpg",
    private: true,
    categories: ["client", "web"],
  },
  {
    id: "curated-rustcord",
    name: "Rustcord",
    description:
      "A side project built for fun: a self-hosted chat and voice server written in Rust, with an Axum gateway, PostgreSQL and a native desktop client.",
    topics: ["rust", "axum", "postgresql", "egui"],
    language: "Rust",
    homepage: null,
    html_url: null,
    image: null,
    private: true,
    featured: false,
    categories: ["systems"],
  },
];
