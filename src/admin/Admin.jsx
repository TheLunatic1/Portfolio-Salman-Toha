import { useEffect, useRef, useState } from "react";
import {
  FiArrowDown, FiArrowUp, FiEye, FiEyeOff, FiLock, FiLogOut, FiPlus, FiSave, FiTrash2, FiUpload, FiExternalLink, FiFolder,
  FiGithub, FiMenu, FiStar,
} from "react-icons/fi";
import { ThemeProvider } from "../context/ThemeContext";
import ProjectCard from "../components/Projects/ProjectCard";
import Messages from "./Messages";
import Security from "./Security";
import { api } from "./api";
import { fetchPublicRepos } from "../lib/github";

const CATEGORY_OPTIONS = [
  { id: "client", label: "Client Work" },
  { id: "opensource", label: "Open Source" },
  { id: "web", label: "Web & Full Stack" },
  { id: "systems", label: "Systems & DevOps" },
  { id: "mobile", label: "Mobile Apps" },
];

const inputClass =
  "w-full rounded-lg border-2 border-[var(--neo-border)] bg-[var(--neo-surface)] text-[var(--neo-text)] px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-600";
const labelClass = "block font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--neo-text-muted)] mb-1";

// Shrinks a picked image in the browser before upload, so cards load fast.
async function toUploadPayload(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

// A public repository in the list: only position, visibility and the Featured
// badge are saved. Everything else is read from GitHub.
function githubEntry(repo, hidden = false, featured = false) {
  return { id: repo.id, source: "github", repo: repo.repo, name: repo.repo, hidden, featured };
}

function newProject() {
  return {
    id: `project-${Date.now().toString(36)}`,
    repo: null,
    name: "",
    description: "",
    topics: [],
    language: "",
    homepage: "",
    html_url: "",
    image: "",
    private: true,
    client: "",
    categories: ["web"],
    featured: true,
    hidden: false,
  };
}

function LoginForm({ configured, twoStep, onSignedIn }) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api("/api/admin?action=login", { method: "POST", body: JSON.stringify({ password, code }) });
      onSignedIn(data.storage);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="neo-box rounded-2xl p-6 sm:p-8 w-full max-w-sm space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center border-2 border-[var(--neo-border)] shadow-[2px_2px_0px_var(--neo-shadow)]">
          <FiLock aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display font-black text-xl text-[var(--neo-text)] leading-tight">Portfolio Admin</h1>
          <p className="font-mono text-xs text-[var(--neo-text-muted)]">Sign in to edit projects</p>
        </div>
      </div>

      {!configured && (
        <p className="text-xs text-[var(--neo-text)] bg-amber-100 dark:bg-amber-950 border-2 border-[var(--neo-border)] rounded-lg p-3">
          Sign-in is not set up yet. Set an <code>ADMIN_PASSWORD</code> environment variable of at least 12 characters, then redeploy.
        </p>
      )}

      <div>
        <label htmlFor="admin-password" className={labelClass}>Password</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      {twoStep && (
        <div>
          <label htmlFor="admin-code" className={labelClass}>6-digit code from your authenticator app</label>
          <input
            id="admin-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={inputClass}
            required
          />
        </div>
      )}

      {error && <p role="alert" className="text-xs font-mono font-bold text-rose-600">{error}</p>}

      <button type="submit" disabled={busy || !configured} className="neo-btn neo-btn-primary rounded-xl w-full py-2.5 text-sm disabled:opacity-60">
        {busy ? "Signing in…" : "Sign In"}
      </button>
      <a href="/" className="block text-center font-mono text-xs text-[var(--neo-text-muted)] hover:underline">Back to the site</a>
    </form>
  );
}

function ProjectEditor({ project, onChange, onUpload, uploading }) {
  const set = (field, value) => onChange({ ...project, [field]: value });
  const toggleCategory = (id) =>
    set("categories", project.categories.includes(id) ? project.categories.filter((c) => c !== id) : [...project.categories, id]);

  // What the card will look like on the site, updated as you type.
  const preview = {
    ...project,
    name: project.name || "Untitled project",
    topics: project.topics.filter(Boolean),
    homepage: project.homepage || null,
    html_url: project.html_url || null,
    image: project.image || null,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 pt-4 border-t-2 border-[var(--neo-border-subtle)]">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
      <div>
        <label className={labelClass}>Name</label>
        <input className={inputClass} value={project.name} onChange={(e) => set("name", e.target.value)} maxLength={80} />
      </div>
      <div>
        <label className={labelClass}>Main language</label>
        <input className={inputClass} value={project.language || ""} onChange={(e) => set("language", e.target.value)} placeholder="TypeScript" maxLength={30} />
      </div>
      <div className="md:col-span-2">
        <label className={labelClass}>Description</label>
        <textarea className={`${inputClass} min-h-[84px]`} value={project.description} onChange={(e) => set("description", e.target.value)} maxLength={400} />
      </div>
      <div>
        <label className={labelClass}>Live site URL</label>
        <input className={inputClass} value={project.homepage || ""} onChange={(e) => set("homepage", e.target.value)} placeholder="https://" />
      </div>
      <div>
        <label className={labelClass}>Public repository URL (leave empty if private)</label>
        <input className={inputClass} value={project.html_url || ""} onChange={(e) => set("html_url", e.target.value)} placeholder="https://github.com/…" />
      </div>
      <div>
        <label className={labelClass}>Tags (comma separated, first four are shown)</label>
        <input
          className={inputClass}
          value={project.topics.join(", ")}
          onChange={(e) => set("topics", e.target.value.split(",").map((t) => t.trim()).filter((t, i, all) => t || i === all.length - 1))}
          placeholder="nextjs, typescript"
        />
      </div>
      <div>
        <label className={labelClass}>Built at / for (optional)</label>
        <input className={inputClass} value={project.client || ""} onChange={(e) => set("client", e.target.value)} placeholder="NRAT Labs" maxLength={60} />
      </div>

      <div className="md:col-span-2">
        <label className={labelClass}>Screenshot</label>
        <div className="flex flex-col sm:flex-row gap-3 items-start">
          <div className="w-full sm:w-48 h-28 rounded-lg border-2 border-[var(--neo-border)] bg-[var(--neo-surface-subtle)] overflow-hidden flex items-center justify-center flex-shrink-0">
            {project.image ? (
              <img src={project.image} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="font-mono text-[11px] text-[var(--neo-text-muted)]">No image</span>
            )}
          </div>
          <div className="flex-1 w-full space-y-2">
            <input className={inputClass} value={project.image || ""} onChange={(e) => set("image", e.target.value)} placeholder="Image URL, or upload one" />
            <label className="neo-btn neo-btn-surface rounded-lg px-3 py-2 text-xs inline-flex cursor-pointer">
              <FiUpload aria-hidden="true" />
              <span>{uploading ? "Uploading…" : "Upload image"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) onUpload(file);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="md:col-span-2">
        <span className={labelClass}>Shown under these filters</span>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((option) => (
            <label key={option.id} className="flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--neo-text)] bg-[var(--neo-surface-subtle)] border-2 border-[var(--neo-border)] rounded-lg px-2.5 py-1.5 cursor-pointer">
              <input type="checkbox" checked={project.categories.includes(option.id)} onChange={() => toggleCategory(option.id)} />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      <div className="md:col-span-2 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs font-bold text-[var(--neo-text)]">
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={project.private} onChange={(e) => set("private", e.target.checked)} />
          Source code is private
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={project.featured !== false} onChange={(e) => set("featured", e.target.checked)} />
          Featured badge
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={Boolean(project.hidden)} onChange={(e) => set("hidden", e.target.checked)} />
          Hidden from the public site
        </label>
      </div>
    </div>

    <aside aria-label="Live preview">
      <span className={labelClass}>Live preview</span>
      {/* Clicks are switched off so the preview never navigates away from unsaved edits. */}
      <div className="pointer-events-none lg:sticky lg:top-28">
        <ProjectCard key={preview.image || "no-image"} repo={preview} />
      </div>
    </aside>
    </div>
  );
}

function Dashboard({ storage, onDirtyChange }) {
  const [projects, setProjects] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [message, setMessage] = useState(null);
  // Folders found on this computer. Only available when the site runs locally.
  const [localRepos, setLocalRepos] = useState(null);
  const [showImport, setShowImport] = useState(false);

  // Public repositories as GitHub reports them, keyed by lower-case name.
  // null while loading, false when GitHub could not be reached.
  const [liveRepos, setLiveRepos] = useState(null);
  // The ref is what the drag handlers read; the state only drives the styling.
  // Styling is applied a tick late because Chrome cancels a drag whose row
  // changes during dragstart.
  const dragRef = useRef(null);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  const endDrag = () => {
    dragRef.current = null;
    setDragId(null);
    setOverId(null);
  };

  useEffect(() => {
    Promise.all([api("/api/projects"), fetchPublicRepos().catch(() => null)])
      .then(([data, repos]) => {
        if (!repos) {
          setLiveRepos(false);
          setProjects(data.projects);
          return;
        }
        setLiveRepos(new Map(repos.map((repo) => [repo.repo.toLowerCase(), repo])));
        // Public repositories the saved list does not mention yet go at the end,
        // exactly where the public site puts them. Ones without a description
        // start hidden, which is also what the site does until the list is saved.
        const known = new Set(data.projects.filter((p) => p.repo).map((p) => p.repo.toLowerCase()));
        const unlisted = repos
          .filter((repo) => !known.has(repo.repo.toLowerCase()))
          .map((repo) => githubEntry(repo, !repo.description));
        setProjects([...data.projects, ...unlisted]);
      })
      .catch((err) => setMessage({ type: "error", text: err.message }));
    // Folder import only exists when the site runs on your own computer.
    if (["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) {
      api("/api/local-repos")
        .then((data) => setLocalRepos(data))
        .catch(() => setLocalRepos(null));
    }
  }, []);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (next) => {
    setProjects(next);
    setDirty(true);
    setMessage(null);
  };

  const changeProject = (updated) => update(projects.map((p) => (p.id === updated.id ? updated : p)));

  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  };

  const liveFor = (project) => (liveRepos && project.repo ? liveRepos.get(project.repo.toLowerCase()) : null);

  const remove = (project) => {
    const live = project.source === "github" ? null : liveFor(project);
    const question = live
      ? `Remove your custom details for "${project.name}"? It goes back to showing what GitHub has. This applies when you save.`
      : `Delete "${project.name || "this project"}"? This applies when you save.`;
    if (!window.confirm(question)) return;
    if (openId === project.id) setOpenId(null);
    // A public repository cannot be deleted from here, only hidden: put its GitHub row back.
    update(
      live
        ? projects.map((p) => (p.id === project.id ? githubEntry(live, project.hidden, project.featured === true) : p))
        : projects.filter((p) => p.id !== project.id)
    );
  };

  // Turns a GitHub row into a full entry you can edit, prefilled from GitHub.
  const customise = (project) => {
    const live = liveFor(project);
    if (!live) return;
    const id = `custom-${live.repo.toLowerCase()}`;
    update(
      projects.map((p) =>
        p.id === project.id
          ? {
              ...newProject(),
              id,
              repo: live.repo,
              name: live.name,
              description: live.description,
              topics: live.topics,
              language: live.language || "",
              homepage: live.homepage || "",
              html_url: live.html_url,
              image: live.image,
              private: false,
              categories: live.categories,
              featured: project.featured === true,
              hidden: project.hidden,
            }
          : p
      )
    );
    setOpenId(id);
  };

  const dropOn = (targetId) => {
    const from = projects.findIndex((p) => p.id === dragRef.current);
    const to = projects.findIndex((p) => p.id === targetId);
    endDrag();
    if (from < 0 || to < 0 || from === to) return;
    const next = [...projects];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    update(next);
  };

  const add = () => {
    const project = newProject();
    update([project, ...projects]);
    setOpenId(project.id);
  };

  const importLocal = (repo) => {
    const project = {
      ...newProject(),
      id: `local-${repo.folder.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name: repo.name,
      description: repo.description,
      language: repo.language || "",
      topics: repo.topics,
      categories: repo.categories,
      // Imported as a hidden draft: nothing goes public until you review it.
      hidden: true,
    };
    update([project, ...projects]);
    setOpenId(project.id);
    setShowImport(false);
  };

  const upload = async (project, file) => {
    setUploadingId(project.id);
    setMessage(null);
    try {
      const data = await api("/api/admin?action=upload", { method: "POST", body: JSON.stringify({ data: await toUploadPayload(file) }) });
      // Read the latest state so edits made during the upload are kept.
      setProjects((current) => current.map((p) => (p.id === project.id ? { ...p, image: data.url } : p)));
      setDirty(true);
    } catch (err) {
      setMessage({ type: "error", text: `Upload failed: ${err.message}` });
    } finally {
      setUploadingId(null);
    }
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const data = await api("/api/projects", { method: "PUT", body: JSON.stringify({ projects }) });
      setProjects(data.projects);
      setDirty(false);
      setMessage({ type: "ok", text: "Saved. The public site shows the new list on its next load." });
    } catch (err) {
      setMessage({ type: "error", text: `Not saved: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      <header className="neo-box rounded-2xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-3 z-20 bg-[var(--neo-surface)]">
        <div>
          <h1 className="font-display font-black text-lg sm:text-xl text-[var(--neo-text)] leading-tight">Projects</h1>
          <p className="font-mono text-[11px] text-[var(--neo-text-muted)]">
            {storage === "blob" && "Saving to Vercel Blob storage"}
            {storage === "file" && "Saving to this computer (.data folder)"}
            {storage === "none" && "No storage connected: changes cannot be saved"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/#projects" target="_blank" rel="noopener noreferrer" className="neo-btn neo-btn-surface rounded-xl px-3 py-2 text-xs">
            <FiExternalLink aria-hidden="true" /> <span>View site</span>
          </a>
          {localRepos && (
            <button onClick={() => setShowImport(!showImport)} disabled={!projects} aria-expanded={showImport} className="neo-btn neo-btn-surface rounded-xl px-3 py-2 text-xs">
              <FiFolder aria-hidden="true" /> <span>Import from this computer</span>
            </button>
          )}
          <button onClick={add} disabled={!projects} className="neo-btn neo-btn-amber rounded-xl px-3 py-2 text-xs">
            <FiPlus aria-hidden="true" /> <span>Add project</span>
          </button>
          <button onClick={save} disabled={!dirty || saving || storage === "none"} className="neo-btn neo-btn-primary rounded-xl px-3 py-2 text-xs disabled:opacity-50">
            <FiSave aria-hidden="true" /> <span>{saving ? "Saving…" : dirty ? "Save changes" : "Saved"}</span>
          </button>
        </div>
      </header>

      {message && (
        <p role="status" className={`neo-box-sm rounded-xl px-4 py-2.5 text-xs font-mono font-bold ${message.type === "ok" ? "text-emerald-600" : "text-rose-600"}`}>
          {message.text}
        </p>
      )}

      {showImport && localRepos && projects && (
        <section aria-label="Project folders on this computer" className="neo-box rounded-2xl p-4 sm:p-5 space-y-3">
          <div>
            <h2 className="font-display font-bold text-base text-[var(--neo-text)]">Project folders on this computer</h2>
            <p className="font-mono text-[11px] text-[var(--neo-text-muted)] break-all">
              Found in {localRepos.root}. Adding one creates a hidden draft from its folder name and package details. No code or GitHub access is used.
            </p>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {localRepos.repos.map((repo) => {
              const id = `local-${repo.folder.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
              const added = projects.some((p) => p.id === id || p.name.toLowerCase() === repo.name.toLowerCase());
              return (
                <li key={repo.folder} className="flex items-center justify-between gap-3 bg-[var(--neo-surface-subtle)] border-2 border-[var(--neo-border)] rounded-xl px-3 py-2">
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-[var(--neo-text)] truncate">{repo.name}</p>
                    <p className="font-mono text-[11px] text-[var(--neo-text-muted)] truncate">
                      {[repo.language, ...repo.topics.slice(0, 3)].filter(Boolean).join(" · ") || "No details found"}
                    </p>
                  </div>
                  <button onClick={() => importLocal(repo)} disabled={added} className="neo-btn neo-btn-surface rounded-lg px-2.5 py-1.5 text-xs flex-shrink-0 disabled:opacity-50">
                    {added ? "Added" : "Add draft"}
                  </button>
                </li>
              );
            })}
          </ul>
          {localRepos.repos.length === 0 && <p className="text-sm text-[var(--neo-text-muted)]">No project folders found.</p>}
        </section>
      )}

      <p className="text-xs sm:text-sm text-[var(--neo-text-muted)]">
        The Projects section follows this order. Drag a row by its handle, or use the arrows. Rows marked GitHub are your public
        repositories: hide the ones you do not want on the site, or customise one to give it your own text and image.
      </p>

      {liveRepos === false && (
        <p role="status" className="neo-box-sm rounded-xl px-4 py-2.5 text-xs font-mono font-bold text-rose-600">
          GitHub could not be reached, so new public repositories are not listed right now. Reload to try again.
        </p>
      )}

      {!projects && !message && <p className="font-mono text-sm text-[var(--neo-text-muted)]">Loading…</p>}

      <ul className="space-y-3">
        {(projects || []).map((project, index) => {
          const isGithub = project.source === "github";
          const live = liveFor(project);
          const open = !isGithub && openId === project.id;
          const title = isGithub ? live?.name || project.repo : project.name || "Untitled project";
          return (
            <li
              key={project.id}
              onDragOver={(e) => {
                if (!dragRef.current) return;
                e.preventDefault();
                if (overId !== project.id) setOverId(project.id);
              }}
              onDrop={(e) => {
                if (!dragRef.current) return;
                e.preventDefault();
                dropOn(project.id);
              }}
              className={`neo-box rounded-2xl p-4 sm:p-5 ${dragId === project.id ? "opacity-40" : ""} ${dragId && overId === project.id && dragId !== project.id ? "outline outline-4 outline-indigo-600" : ""}`}
            >
              <div className="flex items-center gap-3">
                <span
                  draggable
                  onDragStart={(e) => {
                    dragRef.current = project.id;
                    setTimeout(() => setDragId(dragRef.current), 0);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", project.id);
                    const row = e.currentTarget.closest("li");
                    if (row) e.dataTransfer.setDragImage(row, 20, 20);
                  }}
                  onDragEnd={endDrag}
                  title="Drag to reorder"
                  aria-hidden="true"
                  className="hidden sm:flex cursor-grab active:cursor-grabbing text-[var(--neo-text-muted)] p-1"
                >
                  <FiMenu />
                </span>
                <div className="flex flex-col gap-1">
                  <button onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${title} up`} className="neo-btn neo-btn-surface rounded-md p-1 text-xs disabled:opacity-30">
                    <FiArrowUp aria-hidden="true" />
                  </button>
                  <button onClick={() => move(index, 1)} disabled={index === projects.length - 1} aria-label={`Move ${title} down`} className="neo-btn neo-btn-surface rounded-md p-1 text-xs disabled:opacity-30">
                    <FiArrowDown aria-hidden="true" />
                  </button>
                </div>
                {isGithub ? (
                  <div className={`flex-1 min-w-0 ${project.hidden ? "opacity-60" : ""}`}>
                    <span className="font-display font-bold text-base sm:text-lg text-[var(--neo-text)] block truncate">{title}</span>
                    <span className="font-mono text-[11px] text-[var(--neo-text-muted)] flex flex-wrap items-center gap-x-3">
                      <span className="inline-flex items-center gap-1 font-bold"><FiGithub aria-hidden="true" /> GitHub</span>
                      {live && <span className="inline-flex items-center gap-1"><FiStar aria-hidden="true" /> {live.stargazers_count}</span>}
                      {live?.language && <span>{live.language}</span>}
                      {project.featured && <span className="font-bold text-indigo-600">Featured</span>}
                      {project.hidden && <span className="text-rose-600 font-bold">Hidden</span>}
                      {liveRepos && !live && <span className="text-rose-600 font-bold">Not found on GitHub</span>}
                    </span>
                    {live && (
                      <span className="text-xs text-[var(--neo-text-muted)] block truncate mt-0.5">
                        {live.description || "No description on GitHub"}
                      </span>
                    )}
                  </div>
                ) : (
                  <button onClick={() => setOpenId(open ? null : project.id)} aria-expanded={open} className={`flex-1 min-w-0 text-left cursor-pointer ${project.hidden ? "opacity-60" : ""}`}>
                    <span className="font-display font-bold text-base sm:text-lg text-[var(--neo-text)] block truncate">{title}</span>
                    <span className="font-mono text-[11px] text-[var(--neo-text-muted)] flex flex-wrap gap-x-3">
                      {live ? (
                        <>
                          <span className="inline-flex items-center gap-1 font-bold"><FiGithub aria-hidden="true" /> GitHub · customised</span>
                          <span className="inline-flex items-center gap-1"><FiStar aria-hidden="true" /> {live.stargazers_count}</span>
                        </>
                      ) : (
                        <span>{project.private ? "Private source" : "Public"}</span>
                      )}
                      {project.client && <span>{project.client}</span>}
                      {project.hidden && <span className="text-rose-600 font-bold">Hidden</span>}
                    </span>
                  </button>
                )}
                {isGithub && (
                  <button onClick={() => changeProject({ ...project, featured: !project.featured })} aria-pressed={project.featured} aria-label={`Feature ${title}`} title={project.featured ? "Featured: click to remove the badge" : "Click to show the Featured badge"} className={`neo-btn rounded-lg p-2 text-sm ${project.featured ? "neo-btn-amber" : "neo-btn-surface"}`}>
                    <FiStar aria-hidden="true" />
                  </button>
                )}
                <button onClick={() => changeProject({ ...project, hidden: !project.hidden })} aria-label={project.hidden ? `Show ${title}` : `Hide ${title}`} title={project.hidden ? "Hidden: click to show" : "Visible: click to hide"} className="neo-btn neo-btn-surface rounded-lg p-2 text-sm">
                  {project.hidden ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                </button>
                {isGithub ? (
                  <button onClick={() => customise(project)} disabled={!live} title="Give this repository your own text and image" className="neo-btn neo-btn-surface rounded-lg px-3 py-2 text-xs disabled:opacity-40">
                    Customise
                  </button>
                ) : (
                  <button onClick={() => setOpenId(open ? null : project.id)} className="neo-btn neo-btn-surface rounded-lg px-3 py-2 text-xs">
                    {open ? "Close" : "Edit"}
                  </button>
                )}
                {(!isGithub || (liveRepos && !live)) && (
                  <button onClick={() => remove(project)} aria-label={`Delete ${title}`} title={live ? "Remove custom details" : "Delete"} className="neo-btn neo-btn-surface rounded-lg p-2 text-sm hover:text-rose-600">
                    <FiTrash2 aria-hidden="true" />
                  </button>
                )}
              </div>

              {open && (
                <div className="mt-4">
                  <ProjectEditor
                    project={project}
                    onChange={changeProject}
                    onUpload={(file) => upload(project, file)}
                    uploading={uploadingId === project.id}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "messages", label: "Messages" },
  { id: "security", label: "Security" },
];

export default function Admin() {
  const [session, setSession] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("projects");
  const [dirty, setDirty] = useState(false);
  const [messageCount, setMessageCount] = useState(null);

  const signOut = async () => {
    if (dirty && !window.confirm("You have unsaved project changes. Sign out anyway?")) return;
    await api("/api/admin?action=logout", { method: "POST" }).catch(() => {});
    setDirty(false);
    setSession((current) => ({ ...current, authed: false }));
  };

  useEffect(() => {
    document.title = "Portfolio Admin";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);

    api("/api/admin?action=session")
      .then(setSession)
      .catch(() => setError("The admin service is not reachable."));
    return () => robots.remove();
  }, []);

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--neo-bg)] bg-neo-grid text-[var(--neo-text)] px-3 sm:px-6 py-6 sm:py-10 flex flex-col items-center">
        {error && <p role="alert" className="neo-box rounded-xl p-4 font-mono text-sm text-rose-600">{error}</p>}
        {session && !session.authed && (
          <div className="flex-1 flex items-center justify-center w-full">
            <LoginForm
              configured={session.configured}
              twoStep={session.twoStep}
              onSignedIn={(storage) => setSession((current) => ({ ...current, authed: true, storage }))}
            />
          </div>
        )}
        {session?.authed && (
          <>
            <nav aria-label="Admin sections" className="w-full max-w-5xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {TABS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    aria-current={tab === item.id ? "page" : undefined}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border-2 border-[var(--neo-border)] cursor-pointer transition-all ${
                      tab === item.id
                        ? "bg-indigo-600 text-white shadow-[3px_3px_0px_var(--neo-shadow)] -translate-y-0.5"
                        : "bg-[var(--neo-surface)] text-[var(--neo-text)] shadow-[2px_2px_0px_var(--neo-shadow)] hover:bg-[var(--neo-surface-subtle)]"
                    }`}
                  >
                    {item.label}
                    {item.id === "messages" && messageCount > 0 ? ` (${messageCount})` : ""}
                  </button>
                ))}
              </div>
              <button onClick={signOut} className="neo-btn neo-btn-surface rounded-xl px-3 py-2 text-xs">
                <FiLogOut aria-hidden="true" /> <span>Sign out</span>
              </button>
            </nav>
            {/* Projects stays mounted so unsaved edits survive switching tabs. */}
            <div className={tab === "projects" ? "w-full" : "hidden"}>
              <Dashboard storage={session.storage} onDirtyChange={setDirty} />
            </div>
            <div className={tab === "messages" ? "w-full" : "hidden"}>
              <Messages onCount={setMessageCount} />
            </div>
            {tab === "security" && <Security twoStep={session.twoStep} />}
          </>
        )}
      </div>
    </ThemeProvider>
  );
}
