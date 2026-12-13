import { useRef, useState } from "react";
import Local3D from "../Local3D";
import {
  SiNextdotjs, SiJavascript, SiTailwindcss, SiFramer, SiFirebase, SiMongodb,
  SiNodedotjs, SiExpress, SiReactrouter, SiReacthookform, SiVercel, SiJsonwebtokens,
  SiGithub, SiCss3, SiArduino, SiC, SiTypescript, SiLinux, SiNginx, SiWix, SiThreedotjs,
  SiDocker, SiCloudflare, SiZerotier, SiTailscale, SiGithubactions, SiGnubash, SiPostman,
  SiShopify, SiN8N, SiProxmox, SiElectron, SiRust, SiPostgresql, SiPrisma, SiRedis,
  SiStripe, SiZod, SiShadcnui, SiReactquery, SiVitest, SiOpenai, SiPuppeteer, SiCaddy,
  SiExpo, SiCloudflarepages, SiSocketdotio, SiResend, SiDaisyui, SiSwiper, SiPm2,
  SiChartdotjs, SiNetlify, SiKotlin, SiWireguard, SiOpenwrt, SiPihole, SiTruenas,
  SiFigma, SiClaude, SiGraphql, SiSqlite, SiGooglechrome, SiAmazonwebservices,
  SiOllama, SiEthereum, SiUbuntu, SiAlmalinux, SiDebian, SiLetsencrypt, SiCpanel,
  SiHostinger, SiJellyfin, SiPlex, SiHomeassistant, SiAdguard, SiDiscord,
  SiAndroidstudio, SiAndroid, SiFlutter, SiTauri, SiApple, SiSteam, SiEspressif,
  SiRaspberrypi, SiMqtt, SiNpm, SiPnpm, SiVite, SiEslint, SiPrettier, SiYarn, SiBun,
  SiMysql, SiPhp, SiSharp, SiCanva, SiOpencv
} from "react-icons/si";
import { DiResponsive } from "react-icons/di";
import { FcCollaboration } from "react-icons/fc";
import { CiTimer } from "react-icons/ci";
import { GiArtificialIntelligence } from "react-icons/gi";
import { PiMathOperations } from "react-icons/pi";
import { TbTargetArrow, TbPlugConnected, TbTerminal2, TbWebhook, TbRouteSquare, TbBrandVscode } from "react-icons/tb";
import { FaHtml5, FaMobileAlt, FaServer, FaComments, FaHandshake, FaUserTie, FaDesktop, FaDatabase, FaGlobe, FaBox } from "react-icons/fa";
import {
  FaBrain, FaPeopleGroup, FaShieldHalved, FaBolt, FaVial, FaRobot, FaBoxesPacking, FaMagnifyingGlassChart,
  FaClock, FaScaleBalanced, FaFloppyDisk, FaEnvelope, FaGamepad, FaFileLines, FaBell, FaFingerprint, FaLink,
  FaWindows, FaRotate, FaKey, FaShuffle, FaWindowRestore, FaBoxArchive, FaDragon, FaCubes, FaMicrochip,
  FaTemperatureHalf, FaScrewdriverWrench
} from "react-icons/fa6";
import { gsap, useGSAP } from "../../lib/gsap";

const skillSections = [
  {
    id: "frontend",
    title: "Frontend Development",
    badge: "Core Expertise",
    badgeColor: "neo-badge-accent",
    description: "Responsive, accessible interfaces with React and Next.js, typed end to end and animated where it helps.",
    skills: [
      { name: "React.js", type: "local", model: "/models/react.glb", glow: "#61dafb", scale: 0.5 },
      { name: "Next.js", icon: SiNextdotjs, color: "text-[var(--neo-text)]" },
      { name: "TypeScript", icon: SiTypescript, color: "text-blue-500" },
      { name: "JavaScript", icon: SiJavascript, color: "text-yellow-400" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "text-teal-400" },
      { name: "HTML5", icon: FaHtml5, color: "text-orange-500" },
      { name: "CSS3", icon: SiCss3, color: "text-blue-500" },
      { name: "shadcn/ui & Radix", icon: SiShadcnui, color: "text-[var(--neo-text)]" },
      { name: "TanStack Query", icon: SiReactquery, color: "text-rose-500" },
      { name: "Zustand", icon: FaBolt, color: "text-amber-500" },
      { name: "React Hook Form", icon: SiReacthookform, color: "text-pink-500" },
      { name: "React Router", icon: SiReactrouter, color: "text-red-500" },
      { name: "GSAP & Motion", icon: SiFramer, color: "text-fuchsia-500" },
      { name: "Three.js", icon: SiThreedotjs, color: "text-[var(--neo-text)]" },
      { name: "DaisyUI", icon: SiDaisyui, color: "text-teal-300" },
      { name: "Swiper Slider", icon: SiSwiper, color: "text-blue-400" },
      { name: "Responsive UI", icon: DiResponsive, color: "text-sky-400" },
    ]
  },
  {
    id: "backend",
    title: "Backend, Data & Systems",
    badge: "APIs & Databases",
    badgeColor: "neo-badge-cyan",
    description: "APIs and network services in Node.js and Rust, relational and document databases, authentication and payments.",
    skills: [
      { name: "Node.js", icon: SiNodedotjs, color: "text-green-500" },
      { name: "Express.js", icon: SiExpress, color: "text-slate-400" },
      { name: "Rust", icon: SiRust, color: "text-orange-600" },
      { name: "Tokio Async", icon: FaBolt, color: "text-sky-500" },
      { name: "Axum", icon: FaServer, color: "text-indigo-500" },
      { name: "SQLx", icon: FaDatabase, color: "text-emerald-500" },
      { name: "PostgreSQL", icon: SiPostgresql, color: "text-sky-600" },
      { name: "Prisma ORM", icon: SiPrisma, color: "text-[var(--neo-text)]" },
      { name: "MongoDB", icon: SiMongodb, color: "text-green-400" },
      { name: "Redis / Valkey", icon: SiRedis, color: "text-red-500" },
      { name: "REST APIs", icon: PiMathOperations, color: "text-blue-400" },
      { name: "GraphQL", icon: SiGraphql, color: "text-pink-500" },
      { name: "Socket.IO", icon: SiSocketdotio, color: "text-[var(--neo-text)]" },
      { name: "SQLite", icon: SiSqlite, color: "text-sky-500" },
      { name: "MySQL", icon: SiMysql, color: "text-sky-600" },
      { name: "JWT Auth & RBAC", icon: SiJsonwebtokens, color: "text-pink-500" },
      { name: "Two-Step Auth (TOTP)", icon: FaKey, color: "text-amber-500" },
      { name: "Zod Validation", icon: SiZod, color: "text-blue-500" },
      { name: "Stripe Payments", icon: SiStripe, color: "text-indigo-500" },
      { name: "Firebase", icon: SiFirebase, color: "text-yellow-500" },
      { name: "Resend Email", icon: SiResend, color: "text-[var(--neo-text)]" },
      { name: "Protected Routes", icon: TbRouteSquare, color: "text-orange-400" },
      { name: "Axios", icon: FaGlobe, color: "text-purple-500" },
      { name: "Chart.js", icon: SiChartdotjs, color: "text-rose-400" },
      { name: "Web3", icon: SiEthereum, color: "text-indigo-400" },
      { name: "SSH & SFTP (russh)", icon: SiGnubash, color: "text-emerald-500" },
      { name: "Applied Cryptography", icon: FaShieldHalved, color: "text-rose-500" },
    ]
  },
  {
    id: "mobile",
    title: "Mobile & Desktop Apps",
    badge: "Cross-Platform",
    badgeColor: "neo-badge-emerald",
    description: "Android and iOS apps with React Native, plus native desktop apps and command-line tools in Rust (previously Electron).",
    skills: [
      { name: "React Native", icon: FaMobileAlt, color: "text-blue-400" },
      { name: "Expo SDK", icon: SiExpo, color: "text-[var(--neo-text)]" },
      { name: "Expo SDK 54", icon: FaBox, color: "text-emerald-400" },
      { name: "EAS Build", icon: SiExpo, color: "text-indigo-400" },
      { name: "Kotlin (Android)", icon: SiKotlin, color: "text-violet-500" },
      { name: "Android Studio", icon: SiAndroidstudio, color: "text-emerald-500" },
      { name: "Native Android Builds", icon: SiAndroid, color: "text-green-500" },
      { name: "Flutter (Basics)", icon: SiFlutter, color: "text-sky-500" },
      { name: "Push Notifications", icon: FaBell, color: "text-amber-500" },
      { name: "Biometric Auth", icon: FaFingerprint, color: "text-rose-500" },
      { name: "Offline Storage", icon: FaDatabase, color: "text-indigo-400" },
      { name: "Deep Linking", icon: FaLink, color: "text-sky-400" },
      { name: "Rust Desktop", icon: SiRust, color: "text-orange-600" },
      { name: "iced GUI", icon: FaDesktop, color: "text-blue-500" },
      { name: "egui", icon: FaDesktop, color: "text-amber-500" },
      { name: "Ratatui (TUI)", icon: TbTerminal2, color: "text-emerald-400" },
      { name: "Clap CLIs", icon: TbTerminal2, color: "text-amber-500" },
      { name: "Cross-Platform Builds", icon: FaBoxesPacking, color: "text-indigo-400" },
      { name: "Tauri", icon: SiTauri, color: "text-amber-500" },
      { name: "Windows Installers", icon: FaWindows, color: "text-sky-500" },
      { name: "Auto-Updates", icon: FaRotate, color: "text-emerald-500" },
      { name: "System Tray Apps", icon: FaWindowRestore, color: "text-indigo-400" },
      { name: "Linux Packaging", icon: FaBoxArchive, color: "text-amber-600" },
      { name: "macOS Builds", icon: SiApple, color: "text-[var(--neo-text)]" },
      { name: "Electron.js", icon: SiElectron, color: "text-sky-400" },
    ]
  },
  {
    id: "devops",
    title: "DevOps & Infrastructure",
    badge: "Self-Hosted & Cloud",
    badgeColor: "neo-badge-cyan",
    description: "Containerised services on my own hardware and VPS hosts, shipped through gated CI/CD pipelines over private networks.",
    skills: [
      { name: "Docker", icon: SiDocker, color: "text-blue-500" },
      { name: "Docker Compose", icon: SiDocker, color: "text-sky-400" },
      { name: "GitHub Actions", icon: SiGithubactions, color: "text-blue-400" },
      { name: "Linux Servers", icon: SiLinux, color: "text-amber-500" },
      { name: "HomeLab Server", icon: FaServer, color: "text-emerald-500" },
      { name: "Proxmox / KVM", icon: SiProxmox, color: "text-orange-600" },
      { name: "Nginx", icon: SiNginx, color: "text-emerald-500" },
      { name: "Caddy", icon: SiCaddy, color: "text-sky-500" },
      { name: "Cloudflare Tunnels", icon: SiCloudflare, color: "text-orange-500" },
      { name: "Cloudflare Pages", icon: SiCloudflarepages, color: "text-orange-400" },
      { name: "Tailscale", icon: SiTailscale, color: "text-cyan-400" },
      { name: "ZeroTier", icon: SiZerotier, color: "text-amber-400" },
      { name: "SSH Hardening", icon: SiGnubash, color: "text-emerald-400" },
      { name: "WireGuard", icon: SiWireguard, color: "text-rose-600" },
      { name: "OpenWrt", icon: SiOpenwrt, color: "text-sky-500" },
      { name: "Pi-hole", icon: SiPihole, color: "text-red-500" },
      { name: "TrueNAS", icon: SiTruenas, color: "text-sky-600" },
      { name: "PM2 Manager", icon: SiPm2, color: "text-indigo-500" },
      { name: "n8n Automation", icon: SiN8N, color: "text-rose-500" },
      { name: "AWS (Basics)", icon: SiAmazonwebservices, color: "text-amber-500" },
      { name: "Vercel", icon: SiVercel, color: "text-[var(--neo-text)]" },
      { name: "Netlify", icon: SiNetlify, color: "text-cyan-400" },
    ]
  },
  {
    id: "servers",
    title: "Servers & Hosting",
    badge: "Linux Administration",
    badgeColor: "neo-badge-amber",
    description: "Setting up and running Linux servers: networking, security, certificates, backups and hosting for sites and email.",
    skills: [
      { name: "Ubuntu Server", icon: SiUbuntu, color: "text-orange-500" },
      { name: "AlmaLinux", icon: SiAlmalinux, color: "text-sky-500" },
      { name: "Debian", icon: SiDebian, color: "text-rose-600" },
      { name: "Cron Jobs", icon: FaClock, color: "text-amber-500" },
      { name: "Firewall Rules (UFW)", icon: FaShieldHalved, color: "text-rose-500" },
      { name: "Let's Encrypt SSL", icon: SiLetsencrypt, color: "text-blue-600" },
      { name: "DNS Management", icon: FaGlobe, color: "text-sky-500" },
      { name: "Reverse Proxy Setup", icon: FaShuffle, color: "text-emerald-500" },
      { name: "Load Balancing", icon: FaScaleBalanced, color: "text-indigo-400" },
      { name: "Backups", icon: FaFloppyDisk, color: "text-slate-500" },
      { name: "Log Management", icon: FaFileLines, color: "text-amber-600" },
      { name: "Hostinger VPS", icon: SiHostinger, color: "text-violet-600" },
      { name: "cPanel", icon: SiCpanel, color: "text-orange-500" },
      { name: "Shared Hosting", icon: FaServer, color: "text-sky-400" },
      { name: "Domain & Email Setup", icon: FaEnvelope, color: "text-rose-400" },
    ]
  },
  {
    id: "selfhosted",
    title: "Self-Hosting & Game Servers",
    badge: "HomeLab",
    badgeColor: "neo-badge-emerald",
    description: "Services and dedicated game servers I host and maintain on my own hardware.",
    skills: [
      { name: "Jellyfin", icon: SiJellyfin, color: "text-violet-500" },
      { name: "Plex", icon: SiPlex, color: "text-amber-500" },
      { name: "Home Assistant", icon: SiHomeassistant, color: "text-sky-500" },
      { name: "AdGuard Home", icon: SiAdguard, color: "text-emerald-500" },
      { name: "Minecraft Servers", icon: FaCubes, color: "text-green-600" },
      { name: "Palworld Servers", icon: FaDragon, color: "text-sky-500" },
      { name: "Rust Game Servers", icon: FaGamepad, color: "text-orange-600" },
      { name: "Icarus Servers", icon: SiSteam, color: "text-[var(--neo-text)]" },
      { name: "Discord Bots", icon: SiDiscord, color: "text-indigo-500" },
    ]
  },
  {
    id: "iot",
    title: "IoT & Embedded",
    badge: "Hardware",
    badgeColor: "neo-badge-cyan",
    description: "Microcontrollers and single-board computers wired to sensors and connected over MQTT.",
    skills: [
      { name: "ESP32", icon: SiEspressif, color: "text-rose-500" },
      { name: "Arduino", icon: SiArduino, color: "text-teal-500" },
      { name: "Raspberry Pi", icon: SiRaspberrypi, color: "text-rose-600" },
      { name: "Orange Pi", icon: FaMicrochip, color: "text-orange-500" },
      { name: "Banana Pi", icon: FaMicrochip, color: "text-amber-400" },
      { name: "ESP8266 / NodeMCU", icon: SiEspressif, color: "text-amber-500" },
      { name: "MQTT", icon: SiMqtt, color: "text-violet-600" },
      { name: "Sensors", icon: FaTemperatureHalf, color: "text-rose-500" },
      { name: "Soldering", icon: FaScrewdriverWrench, color: "text-slate-500" },
      { name: "OpenCV & Pi Camera", icon: SiOpencv, color: "text-emerald-500" },
    ]
  },
  {
    id: "automation",
    title: "AI & Automation",
    badge: "Workflows & Agents",
    badgeColor: "neo-badge-accent",
    description: "Workflow automation, AI features inside products, and tools that let AI agents work with real systems.",
    skills: [
      { name: "n8n Workflows", icon: SiN8N, color: "text-rose-500" },
      { name: "MCP Servers", icon: TbPlugConnected, color: "text-indigo-500" },
      { name: "Claude API", icon: SiClaude, color: "text-orange-500" },
      { name: "OpenAI API", icon: SiOpenai, color: "text-[var(--neo-text)]" },
      { name: "AI Coding Agents", icon: FaRobot, color: "text-sky-500" },
      { name: "Ollama & Local Models", icon: SiOllama, color: "text-[var(--neo-text)]" },
      { name: "RAG", icon: FaMagnifyingGlassChart, color: "text-emerald-500" },
      { name: "AI Integrations", icon: GiArtificialIntelligence, color: "text-indigo-400" },
      { name: "Webhooks", icon: TbWebhook, color: "text-fuchsia-500" },
      { name: "Puppeteer", icon: SiPuppeteer, color: "text-emerald-500" },
    ]
  },
  {
    id: "tools",
    title: "Testing & Tooling",
    badge: "Quality",
    badgeColor: "neo-badge-emerald",
    description: "Version control, automated tests and the checks that run before anything ships.",
    skills: [
      { name: "Git", type: "local", model: "/models/git.glb", glow: "#f05032", scale: 1.5 },
      { name: "GitHub", icon: SiGithub, color: "text-[var(--neo-text)]" },
      { name: "Playwright E2E", icon: FaVial, color: "text-emerald-500" },
      { name: "Vitest", icon: SiVitest, color: "text-lime-500" },
      { name: "Postman", icon: SiPostman, color: "text-orange-500" },
      { name: "Vite", icon: SiVite, color: "text-violet-500" },
      { name: "ESLint", icon: SiEslint, color: "text-indigo-500" },
      { name: "Prettier", icon: SiPrettier, color: "text-teal-500" },
      { name: "npm", icon: SiNpm, color: "text-red-600" },
      { name: "pnpm", icon: SiPnpm, color: "text-amber-500" },
      { name: "Yarn", icon: SiYarn, color: "text-sky-600" },
      { name: "Bun", icon: SiBun, color: "text-amber-600" },
      { name: "Figma", icon: SiFigma, color: "text-pink-500" },
      { name: "Canva", icon: SiCanva, color: "text-cyan-500" },
      { name: "VS Code Extensions", icon: TbBrandVscode, color: "text-blue-500" },
      { name: "Browser Extensions", icon: SiGooglechrome, color: "text-amber-500" },
    ]
  },
  {
    id: "cms",
    title: "CMS & Headless E-Commerce",
    badge: "Headless & Studio",
    badgeColor: "neo-badge-emerald",
    description: "Headless storefronts and custom development on Wix Studio and Shopify.",
    skills: [
      { name: "Wix Studio", icon: SiWix, color: "text-[var(--neo-text)]" },
      { name: "Wix Headless", icon: SiWix, color: "text-indigo-400" },
      { name: "Wix Velo", icon: SiWix, color: "text-amber-400" },
      { name: "Shopify Headless", icon: SiShopify, color: "text-emerald-500" },
      { name: "Headless CMS", icon: SiNextdotjs, color: "text-sky-400" },
    ]
  },
  {
    id: "cs",
    title: "CS Fundamentals & Languages",
    badge: "Computer Science",
    badgeColor: "neo-badge-amber",
    description: "Algorithms, data structures and the languages I learned them in.",
    skills: [
      { name: "C++", type: "local", model: "/models/c.glb", glow: "#004482", scale: 0.05 },
      { name: "Python", type: "local", model: "/models/python.glb", glow: "#3776ab", scale: 0.05 },
      { name: "Java", type: "local", model: "/models/java.glb", glow: "#ea2d2e", scale: 0.5 },
      { name: "Problem Solving", type: "local", model: "/models/problem-solving.glb", glow: "#a855f7", scale: 10 },
      { name: "C Language", icon: SiC, color: "text-blue-600" },
      { name: "C# (Basics)", icon: SiSharp, color: "text-violet-600" },
      { name: "PHP (Basics)", icon: SiPhp, color: "text-indigo-400" },
      { name: "IoT & Arduino", icon: SiArduino, color: "text-teal-500" },
      { name: "AI & ML", icon: GiArtificialIntelligence, color: "text-indigo-400" },
    ]
  },
  {
    id: "soft",
    title: "Leadership & Collaboration",
    badge: "Team Lead & Founder",
    badgeColor: "neo-badge-emerald",
    description: "Leading a frontend team and running client projects from scoping to handover.",
    skills: [
      { name: "Team Leadership", icon: FaUserTie, color: "text-amber-400" },
      { name: "Team Coordination", icon: FaPeopleGroup, color: "text-blue-400" },
      { name: "Client Handling", icon: FaHandshake, color: "text-emerald-400" },
      { name: "Decision Making", icon: FaBrain, color: "text-purple-400" },
      { name: "Collaboration", icon: FcCollaboration, color: "text-green-400" },
      { name: "Time Management", icon: CiTimer, color: "text-yellow-400" },
      { name: "Communication", icon: FaComments, color: "text-teal-400" },
      { name: "Agile & Planning", icon: TbTargetArrow, color: "text-rose-400" },
    ]
  }
];

export default function Skills() {
  const sectionRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState("all");

  useGSAP(
    () => {
      gsap.from(".skills-header", {
        opacity: 0,
        y: 35,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".skills-header",
          start: "top 85%",
        },
      });

      const categories = document.querySelectorAll(".skill-category-block");
      categories.forEach((cat) => {
        gsap.from(cat.querySelectorAll(".skill-card-item"), {
          opacity: 0,
          y: 20,
          scale: 0.95,
          stagger: 0.02,
          duration: 0.35,
          ease: "power2.out",
          scrollTrigger: {
            trigger: cat,
            start: "top 85%",
          },
        });
      });
    },
    { scope: sectionRef, dependencies: [activeCategory] }
  );

  const displayedSections = activeCategory === "all"
    ? skillSections
    : skillSections.filter((s) => s.id === activeCategory);

  const totalSkillsCount = skillSections.reduce((acc, s) => acc + s.skills.length, 0);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="py-16 sm:py-24 px-2.5 sm:px-6 lg:px-8 bg-[var(--neo-bg)] relative border-t-2 border-[var(--neo-border)]"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto w-full">
        
        {/* Header */}
        <div className="skills-header text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-2.5 sm:space-y-4">
          <div className="inline-flex items-center gap-2">
            <span className="neo-badge neo-badge-cyan rounded-full text-[9px] xs:text-[10px] sm:text-xs">
              // TECHNICAL SKILLS
            </span>
          </div>
          <h2 className="text-2xl xs:text-3xl sm:text-5xl font-black font-display text-[var(--neo-text)] tracking-tight">
            Skills & Stack
          </h2>
          <p className="text-xs sm:text-base lg:text-lg text-[var(--neo-text-muted)]">
            The tools I use in production: full-stack web, backend systems, mobile and desktop apps, and the infrastructure that runs them.
          </p>
        </div>

        {/* Category Tabs Filter */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-8 sm:mb-10">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] xs:text-[11px] sm:text-xs font-mono font-bold border-2 border-[var(--neo-border)] transition-all cursor-pointer ${
              activeCategory === "all"
                ? "bg-indigo-600 text-white shadow-[2px_2px_0px_var(--neo-shadow)] -translate-y-0.5"
                : "bg-[var(--neo-surface)] text-[var(--neo-text)] shadow-[1px_1px_0px_var(--neo-shadow)] hover:bg-[var(--neo-surface-subtle)]"
            }`}
          >
            All Skills ({totalSkillsCount})
          </button>
          {skillSections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveCategory(sec.id)}
              className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] xs:text-[11px] sm:text-xs font-mono font-bold border-2 border-[var(--neo-border)] transition-all cursor-pointer ${
                activeCategory === sec.id
                  ? "bg-indigo-600 text-white shadow-[2px_2px_0px_var(--neo-shadow)] -translate-y-0.5"
                  : "bg-[var(--neo-surface)] text-[var(--neo-text)] shadow-[1px_1px_0px_var(--neo-shadow)] hover:bg-[var(--neo-surface-subtle)]"
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>

        {/* Skill Category Blocks */}
        <div className="space-y-8 sm:space-y-10">
          {displayedSections.map((section) => (
            <div
              key={section.id}
              className="skill-category-block neo-box rounded-2xl p-3.5 sm:p-5 lg:p-6 bg-[var(--neo-surface)]"
            >
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-3 sm:pb-4 mb-4 sm:mb-5 border-b-2 border-[var(--neo-border)]">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-xl font-bold font-display text-[var(--neo-text)]">
                      {section.title}
                    </h3>
                    <span className={`neo-badge ${section.badgeColor} rounded-md text-[9px] sm:text-[10px]`}>
                      {section.badge}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-[var(--neo-text-muted)] mt-0.5">
                    {section.description}
                  </p>
                </div>
                <div className="font-mono text-[10px] sm:text-xs font-bold text-[var(--neo-text-subtle)]">
                  {section.skills.length} {section.id === "soft" ? "Skills" : "Tools"}
                </div>
              </div>

              {/* Skills Grid: Proportional, Compact & Uniform Squares on ALL screens */}
              <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8 2xl:grid-cols-9 gap-2 xs:gap-2.5 sm:gap-3">
                {section.skills.map((skill, sIdx) => (
                  <div key={sIdx} className="skill-card-item aspect-square w-full">
                    {skill.type === "local" ? (
                      <Local3D
                        model={skill.model}
                        glow={skill.glow}
                        name={skill.name}
                        scale={skill.scale || 1}
                      />
                    ) : (
                      <div className="aspect-square w-full neo-box-sm neo-hover-lift rounded-xl p-1.5 xs:p-2 sm:p-2.5 flex flex-col items-center justify-between text-center bg-[var(--neo-surface-subtle)] group cursor-pointer">
                        <div className="flex-1 w-full flex items-center justify-center">
                          <skill.icon
                            aria-hidden="true"
                            className={`text-2xl xs:text-3xl sm:text-3xl md:text-4xl ${skill.color} transition-transform duration-300 group-hover:scale-115 group-hover:-rotate-3`}
                          />
                        </div>
                        <p className="font-display font-bold text-[9px] xs:text-[10px] sm:text-[11px] text-[var(--neo-text)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-tight w-full text-center pt-0.5">
                          {skill.name}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}