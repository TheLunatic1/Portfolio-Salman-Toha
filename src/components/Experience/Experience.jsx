import { useRef } from "react";
import { FiServer, FiCode, FiAward, FiCheckCircle, FiBriefcase, FiExternalLink, FiUsers } from "react-icons/fi";
import { gsap, useGSAP } from "../../lib/gsap";

const experiences = [
  {
    period: "2026 — Present",
    category: "Current Role",
    badgeColor: "neo-badge-emerald",
    role: "Co-Founder · Full-Stack, DevOps & Automation Lead",
    company: "NRAT Labs",
    subtitle: "Independent engineering studio • Dhaka, Bangladesh • Remote worldwide",
    link: "https://www.nratlabs.com",
    linkLabel: "nratlabs.com",
    wide: true,
    description:
      "Co-founded an engineering studio of four that builds production web applications, storefronts, infrastructure and workflow automation for startups and growing businesses. I lead full-stack delivery, deployment pipelines and automation, working directly with clients from scoping through launch and support.",
    highlights: [
      "Shipped client platforms in healthcare, e-commerce and consumer SaaS, including Cuply, Prestige HCS, 1of1hx, Elite Teen Counseling, Procrastinating.com and House & Paw",
      "Own the delivery pipeline: lint, type checks, unit tests, bundle budgets and Playwright end-to-end tests run before deploys",
      "Run containerised production services on VPS and self-hosted hardware with Docker Compose",
      "Automate client intake and internal operations with n8n workflows and MCP tooling",
    ],
    icon: FiBriefcase,
    techStack: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "MongoDB", "Docker", "GitHub Actions", "n8n"],
  },
  {
    period: "Apr 2026 — Dec 2026",
    category: "Professional Experience",
    badgeColor: "neo-badge-accent",
    role: "Executive Frontend",
    company: "Pixelora Studio",
    subtitle: "Dhaka, Bangladesh",
    description:
      "Joined as a Frontend Developer and finished as Executive Frontend Team Lead, Custom Development. Built and led delivery of custom React, Next.js and TypeScript frontends, headless commerce storefronts and animated marketing sites for international clients.",
    highlights: [
      "Led the custom development frontend team: planning, code review and client communication",
      "Built responsive, production interfaces with React, Next.js, TypeScript and Tailwind CSS",
      "Integrated headless platforms (Wix Headless, Shopify Headless) over REST and GraphQL APIs",
      "Worked with design, product and QA to ship on client timelines",
    ],
    icon: FiUsers,
    techStack: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Wix Headless", "Shopify Headless"],
  },
  {
    period: "2023 — Present",
    category: "DevOps & Infrastructure",
    badgeColor: "neo-badge-cyan",
    role: "Self-Hosted Infrastructure & CI/CD",
    company: "Custom HomeLab Server",
    subtitle: "Physical server • Docker • Cloudflare • Tailscale",
    link: "https://toha.tail2c2947.ts.net",
    linkLabel: "toha.tail2c2947.ts.net",
    description:
      "Built and operate a physical home server running Linux and virtualisation, used as the staging and production host for my own services. Each service runs as an isolated Docker Compose stack and ships through gated GitHub Actions pipelines.",
    highlights: [
      "Gated pipelines: every push is type-checked, linted, built and security-scanned before a deploy job is allowed to run",
      "Deploy jobs rebuild only the affected container over SSH; each stack has its own network and named volumes",
      "Private access over Tailscale and ZeroTier; public endpoints exposed through Cloudflare Tunnels with TLS",
      "Hosts n8n automation, databases and my Rust services (PostgreSQL, Valkey, Axum)",
    ],
    icon: FiServer,
    techStack: ["Linux", "Docker Compose", "GitHub Actions", "Proxmox", "Nginx", "Cloudflare Tunnels", "Tailscale", "ZeroTier", "n8n"],
  },
  {
    period: "2022 — Present",
    category: "Open Source & Independent",
    badgeColor: "neo-badge-accent",
    role: "Full Stack, Rust & Cross-Platform Developer",
    company: "Independent & Open Source",
    subtitle: "Rust • MERN • React Native • Expo",
    link: "https://github.com/TheLunatic1/Glyph",
    linkLabel: "github.com/TheLunatic1/Glyph",
    description:
      "Design and build web, mobile and desktop software end to end. My desktop work has moved from Electron to native Rust: Glyph, my open-source SSH client and MCP server, was rewritten in Rust for version 3.",
    highlights: [
      "Created Glyph: SSH terminal, SFTP, tunnels and an encrypted vault in Rust (iced, Tokio, russh), with a React Native companion app",
      "Side projects in Rust for fun, such as Rustcord, a self-hosted chat and voice server (Axum, PostgreSQL, egui)",
      "Delivered full-stack web apps with React, Next.js, Node.js and MongoDB, including auth, role-based access and payments",
      "Built Android and iOS apps with React Native and Expo",
    ],
    icon: FiCode,
    techStack: ["Rust", "Tokio", "Axum", "iced", "React.js", "React Native", "Expo", "Node.js", "MongoDB"],
  },
  {
    period: "2022 — 2026",
    category: "Education",
    badgeColor: "neo-badge-amber",
    role: "BSc in Computer Science & Engineering",
    company: "Daffodil International University",
    subtitle: "Dhaka, Bangladesh",
    description:
      "Computer science degree with a grounding in algorithms, data structures, computer networks, database systems and software engineering. Earlier: HSC GPA 4.95 / 5.00.",
    highlights: [
      "Coursework: Data Structures, Algorithms, DBMS, Operating Systems, Computer Networks",
      "Problem solving in C, C++, Python and Java",
      "Team projects and software engineering coursework",
    ],
    icon: FiAward,
    techStack: ["Algorithms", "Data Structures", "C++", "Python", "Java", "DBMS", "Computer Networks"],
  },
];

export default function Experience() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      gsap.from(".exp-header", {
        opacity: 0,
        y: 40,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".exp-header",
          start: "top 85%",
        },
      });

      gsap.from(".exp-card", {
        opacity: 0,
        y: 50,
        stagger: 0.15,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".exp-timeline",
          start: "top 80%",
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="py-16 sm:py-24 2xl:py-32 px-2.5 sm:px-6 lg:px-8 bg-[var(--neo-bg)] relative border-t-2 border-b-2 border-[var(--neo-border)]"
    >
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto w-full">
        
        {/* Section Header */}
        <div className="exp-header text-center max-w-3xl mx-auto mb-10 sm:mb-16 space-y-2.5 sm:space-y-4">
          <div className="inline-flex items-center gap-2">
            <span className="neo-badge neo-badge-accent rounded-full text-[9px] xs:text-[10px] sm:text-xs">
              // CAREER
            </span>
          </div>
          <h2 className="text-2xl xs:text-3xl sm:text-5xl 2xl:text-6xl font-black font-display text-[var(--neo-text)] tracking-tight">
            Experience
          </h2>
          <p className="text-xs sm:text-base lg:text-lg 2xl:text-xl text-[var(--neo-text-muted)]">
            Running an engineering studio, leading a frontend team, operating my own infrastructure, and the open-source work in between.
          </p>
        </div>

        {/* Experience Timeline Grid */}
        <div className="exp-timeline grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 2xl:gap-10">
          {experiences.map((exp, index) => {
            const Icon = exp.icon;
            return (
              <div
                key={index}
                className={`exp-card neo-box neo-hover-lift rounded-2xl p-4 sm:p-7 2xl:p-8 flex flex-col justify-between ${exp.wide ? "md:col-span-2" : ""}`}
              >
                <div>
                  {/* Top Bar: Period & Category Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4 flex-wrap">
                    <span className="font-mono text-[10px] sm:text-xs 2xl:text-sm font-bold text-[var(--neo-text)] bg-[var(--neo-surface-subtle)] px-2.5 py-1 rounded-md border border-[var(--neo-border-subtle)]">
                      {exp.period}
                    </span>
                    <span className={`neo-badge ${exp.badgeColor} rounded-md text-[9px] sm:text-[11px] 2xl:text-xs`}>
                      {exp.category}
                    </span>
                  </div>

                  {/* Role Title, Company & Icon */}
                  <div className="flex items-start gap-3 sm:gap-3.5 mb-3">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 2xl:w-12 2xl:h-12 rounded-xl bg-[var(--neo-surface-subtle)] border-2 border-[var(--neo-border)] shadow-[2px_2px_0px_var(--neo-shadow)] flex items-center justify-center text-indigo-600 dark:text-indigo-400 flex-shrink-0 text-xl sm:text-2xl">
                      <Icon aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base sm:text-xl 2xl:text-2xl font-bold font-display text-[var(--neo-text)] leading-snug">
                        {exp.role}
                      </h3>
                      <p className="font-mono text-xs sm:text-sm 2xl:text-base font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                        {exp.company}
                      </p>
                      <p className="font-mono text-[10px] sm:text-[11px] 2xl:text-xs text-[var(--neo-text-muted)]">
                        {exp.subtitle}
                      </p>
                      {exp.link && (
                        <div className="mt-1.5">
                          <a
                            href={exp.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visit ${exp.linkLabel || exp.link}`}
                            className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 bg-cyan-500/10 hover:bg-cyan-500/20 px-2 py-0.5 rounded-md border border-cyan-500/30 transition-all hover:scale-105"
                          >
                            <FiExternalLink className="text-[10px] sm:text-xs flex-shrink-0" aria-hidden="true" />
                            <span>{exp.linkLabel || exp.link.replace(/^https?:\/\//, "")}</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm 2xl:text-base text-[var(--neo-text-muted)] leading-relaxed mb-4">
                    {exp.description}
                  </p>

                  {/* Key Highlights */}
                  <div className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-5">
                    {exp.highlights.map((item, hIdx) => (
                      <div key={hIdx} className="flex items-start gap-2 text-xs sm:text-sm 2xl:text-base text-[var(--neo-text)]">
                        <FiCheckCircle className="text-emerald-500 mt-0.5 flex-shrink-0 text-sm 2xl:text-base" aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Pills */}
                <div className="pt-3 sm:pt-3.5 border-t-2 border-[var(--neo-border-subtle)]">
                  <div className="flex flex-wrap gap-1.5 2xl:gap-2">
                    {exp.techStack.map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[10px] sm:text-[11px] 2xl:text-xs font-mono font-bold bg-[var(--neo-surface-subtle)] text-[var(--neo-text)] px-2 py-0.5 2xl:px-2.5 2xl:py-1 rounded border border-[var(--neo-border-subtle)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
