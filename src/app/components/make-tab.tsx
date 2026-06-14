import { useState, useRef, useEffect, useCallback } from "react";
import {
  Play, Send, ChevronRight, ChevronDown, FileCode2,
  Folder, FolderOpen, Loader2, Upload, RotateCcw,
  Plus, Trash2, Eraser, ChevronDown as ChevronDownSm,
  Menu, Sun, Moon, FolderOpen as FolderOpenIcon,
} from "lucide-react";
import {
  ResizablePanelGroup, ResizablePanel, ResizableHandle,
} from "./ui/resizable";

// ── Types ─────────────────────────────────────────────────────────────────────
type ViewMode = "build" | "code";
type Message  = { id: number; role: "user" | "assistant"; content: string };
type FileNode = { name: string; type: "file" | "folder"; path?: string; children?: FileNode[] };
type Session  = { id: string; name: string; messages: Message[]; previewHtml: string; createdAt: number };

// ── Session helpers ───────────────────────────────────────────────────────────
const SESSION_KEY = "make_sessions";
const ACTIVE_KEY  = "make_active_session";

function loadSessions(): Session[] {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "[]"); } catch { return []; }
}
function saveSessions(sessions: Session[]) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
}
function newSession(name?: string): Session {
  return {
    id: Date.now().toString(),
    name: name ?? `Project ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
    messages: [{ id: 0, role: "assistant", content: "Hi! I'm your Make assistant. Describe what you'd like to build and I'll generate it live in the preview." }],
    previewHtml: BLANK_PREVIEW_HTML,
    createdAt: Date.now(),
  };
}

// ── File tree ─────────────────────────────────────────────────────────────────
const FILE_TREE: FileNode[] = [
  { name: "src", type: "folder", children: [
    { name: "app", type: "folder", children: [
      { name: "App.tsx", type: "file", path: "src/app/App.tsx" },
      { name: "components", type: "folder", children: [
        { name: "home-tab.tsx",          type: "file", path: "src/app/components/home-tab.tsx" },
        { name: "make-tab.tsx",          type: "file", path: "src/app/components/make-tab.tsx" },
        { name: "geo-terminal.tsx",      type: "file", path: "src/app/components/geo-terminal.tsx" },
        { name: "stocks-tab.tsx",        type: "file", path: "src/app/components/stocks-tab.tsx" },
        { name: "entertainment-tab.tsx", type: "file", path: "src/app/components/entertainment-tab.tsx" },
        { name: "camera-tab.tsx",        type: "file", path: "src/app/components/camera-tab.tsx" },
        { name: "settings-tab.tsx",      type: "file", path: "src/app/components/settings-tab.tsx" },
        { name: "custom-cursor.tsx",     type: "file", path: "src/app/components/custom-cursor.tsx" },
        { name: "ui", type: "folder", children: [
          { name: "button.tsx",   type: "file", path: "src/app/components/ui/button.tsx" },
          { name: "select.tsx",   type: "file", path: "src/app/components/ui/select.tsx" },
          { name: "tabs.tsx",     type: "file", path: "src/app/components/ui/tabs.tsx" },
          { name: "input.tsx",    type: "file", path: "src/app/components/ui/input.tsx" },
          { name: "resizable.tsx",type: "file", path: "src/app/components/ui/resizable.tsx" },
        ]},
      ]},
    ]},
    { name: "styles", type: "folder", children: [
      { name: "theme.css",   type: "file", path: "src/styles/theme.css" },
      { name: "index.css",   type: "file", path: "src/styles/index.css" },
      { name: "fonts.css",   type: "file", path: "src/styles/fonts.css" },
      { name: "tailwind.css",type: "file", path: "src/styles/tailwind.css" },
    ]},
  ]},
  { name: "package.json",   type: "file", path: "package.json" },
  { name: "vite.config.ts", type: "file", path: "vite.config.ts" },
];

// ── File contents (representative) ────────────────────────────────────────────
const FILE_CONTENTS: Record<string, string> = {
  "src/app/App.tsx": `import { useState } from "react";
import { Home, Code2, Globe, Camera, TrendingUp, Clapperboard, Settings } from "lucide-react";
import { HomeTab }          from "./components/home-tab";
import { MakeTab }          from "./components/make-tab";
import { GeoTerminal }      from "./components/geo-terminal";
import { CameraTab }        from "./components/camera-tab";
import { StocksTab }        from "./components/stocks-tab";
import { EntertainmentTab } from "./components/entertainment-tab";
import { SettingsTab }      from "./components/settings-tab";
import { CustomCursor }     from "./components/custom-cursor";

type Tab = "home" | "make" | "globe" | "camera" | "stocks" | "entertainment" | "settings";
type StockNav = { symbol: string; country: string } | null;

const TABS = [
  { id: "home",          Icon: Home         },
  { id: "make",          Icon: Code2        },
  { id: "globe",         Icon: Globe        },
  { id: "camera",        Icon: Camera       },
  { id: "stocks",        Icon: TrendingUp   },
  { id: "entertainment", Icon: Clapperboard },
  { id: "settings",      Icon: Settings     },
];

export default function App() {
  const [active,   setActive]   = useState<Tab>("home");
  const [stockNav, setStockNav] = useState<StockNav>(null);

  const goToStock = (symbol: string, country: string) => {
    setStockNav({ symbol, country });
    setActive("stocks");
  };

  return (
    <div className="size-full relative overflow-hidden bg-background">
      <CustomCursor />
      <div className="absolute inset-0">
        {active === "home"          && <HomeTab />}
        {active === "make"          && <MakeTab />}
        {active === "globe"         && <GeoTerminal onNavigateToStock={goToStock} />}
        {active === "camera"        && <CameraTab />}
        {active === "stocks"        && <StocksTab initialCountry={stockNav?.country} initialSymbol={stockNav?.symbol} />}
        {active === "entertainment" && <EntertainmentTab />}
        {active === "settings"      && <SettingsTab />}
      </div>
      <nav className="absolute bottom-6 inset-x-0 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-0.5">
          {TABS.map(({ id, Icon }) => (
            <button key={id} onClick={() => setActive(id as Tab)}
              style={{ border:"none", outline:"none", boxShadow:"none", background:"transparent" }}
              className={\`flex items-center justify-center w-8 h-8 rounded-lg transition-all \${
                active === id ? "text-zinc-100" : "text-zinc-600 hover:text-zinc-400"
              }\`}>
              <Icon size={14} strokeWidth={active === id ? 2 : 1.5} />
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}`,
  "package.json": `{
  "name": "@figma/my-make-file",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": { "build": "vite build" },
  "dependencies": {
    "@radix-ui/react-select": "2.1.6",
    "@radix-ui/react-tabs": "1.1.3",
    "class-variance-authority": "0.7.1",
    "clsx": "2.1.1",
    "d3-geo": "3.1.1",
    "lucide-react": "0.487.0",
    "motion": "12.23.24",
    "react-resizable-panels": "2.1.7",
    "recharts": "2.15.2",
    "sonner": "2.0.3",
    "tailwind-merge": "3.2.0",
    "topojson-client": "3.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "4.1.12",
    "@vitejs/plugin-react": "4.7.0",
    "tailwindcss": "4.1.12",
    "vite": "6.3.5"
  },
  "peerDependencies": {
    "react": "18.3.1",
    "react-dom": "18.3.1"
  }
}`,
  "vite.config.ts": `import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [ react(), tailwindcss() ],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  assetsInclude: ['**/*.svg', '**/*.csv'],
})`,
  "src/styles/index.css": `@import './fonts.css';
@import './tailwind.css';
@import './theme.css';`,
  "src/styles/fonts.css": `@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap');`,
  "src/styles/tailwind.css": `@import 'tailwindcss' source(none);
@source '../**/*.{js,ts,jsx,tsx}';
@import 'tw-animate-css';`,
  "src/styles/theme.css": `@custom-variant dark (&:is(.dark *));

:root {
  --font-size: 16px;
  --background: oklch(0.141 0.005 285.82);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.179 0.005 285.88);
  --card-foreground: oklch(0.985 0 0);
  --primary: oklch(0.985 0 0);
  --primary-foreground: oklch(0.141 0.005 285.82);
  --secondary: oklch(0.269 0.005 285.88);
  --muted: oklch(0.21 0.005 285.88);
  --muted-foreground: oklch(0.556 0.007 285.84);
  --accent: oklch(0.269 0.005 285.88);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.269 0.005 285.88);
  --radius: 0.5rem;
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body {
    @apply bg-background text-foreground;
    color-scheme: dark;
    cursor: none !important;
  }
  *, *::before, *::after { cursor: none !important; }
  html { font-size: var(--font-size); font-family: 'Poppins', sans-serif; }
}`,
};

// ── Preview placeholder ────────────────────────────────────────────────────────
const BLANK_PREVIEW = `<!DOCTYPE html><html><head>
<script src="https://cdn.tailwindcss.com"></script>
<style>
  body{background:#09090b;margin:0;height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui;}
  .grid{background-image:linear-gradient(rgba(63,63,70,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(63,63,70,.35) 1px,transparent 1px);background-size:20px 20px;position:fixed;inset:0;}
  .fade{background:radial-gradient(ellipse 70% 55% at 50%50%,transparent 0%,#09090b 100%);position:fixed;inset:0;}
  .label{color:rgba(113,113,122,.4);font-size:11px;letter-spacing:.15em;position:relative;z-index:1;}
</style></head>
<body><div class="grid"></div><div class="fade"></div><p class="label">PREVIEW</p></body></html>`;

const BLANK_PREVIEW_LIGHT = `<!DOCTYPE html><html><head>
<script src="https://cdn.tailwindcss.com"></script>
<style>
  body{background:#f8f8f9;margin:0;height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui;}
  .grid{background-image:linear-gradient(rgba(212,212,216,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(212,212,216,.6) 1px,transparent 1px);background-size:20px 20px;position:fixed;inset:0;}
  .fade{background:radial-gradient(ellipse 70% 55% at 50%50%,transparent 0%,#f8f8f9 100%);position:fixed;inset:0;}
  .label{color:rgba(113,113,122,.5);font-size:11px;letter-spacing:.15em;position:relative;z-index:1;}
</style></head>
<body><div class="grid"></div><div class="fade"></div><p class="label">PREVIEW</p></body></html>`;

function applyLightPreview(html: string): string {
  const s = `<style>html,body{background:#f8f8f9!important;color:#18181b!important;}*{border-color:#e4e4e7!important}</style>`;
  return html.includes("</head>") ? html.replace("</head>", s + "</head>") : s + html;
}

// Re-export blank preview for session use
const BLANK_PREVIEW_HTML = BLANK_PREVIEW;

// ── AI config ─────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a coding assistant in a developer dashboard. Help users write React components and UIs.
When generating UI code output a COMPLETE standalone HTML page with Tailwind CDN, wrapped in a fenced block:

\`\`\`html
<!DOCTYPE html><html><head>
  <script src="https://cdn.tailwindcss.com"></script>
</head><body class="bg-zinc-900 text-white p-8">
  <!-- content here -->
</body></html>
\`\`\`

Keep responses concise. Default to dark zinc palette.`;

const MOCK_REPLY = `I'll build that component now.

\`\`\`html
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500&display=swap" rel="stylesheet">
  <style>body{font-family:'Poppins',sans-serif;}</style>
</head>
<body class="bg-zinc-950 text-white min-h-screen p-8">
  <div class="max-w-lg mx-auto space-y-5">
    <div>
      <p class="text-xs text-zinc-500 tracking-widest uppercase mb-1">Dashboard</p>
      <h1 class="text-2xl font-light text-zinc-100">Welcome to Make</h1>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div class="bg-zinc-900 border border-zinc-800/60 rounded-xl p-4">
        <p class="text-xs text-zinc-500 mb-1">Active users</p>
        <p class="text-2xl font-light">2,481</p>
        <p class="text-xs text-green-500 mt-1">+12.4%</p>
      </div>
      <div class="bg-zinc-900 border border-zinc-800/60 rounded-xl p-4">
        <p class="text-xs text-zinc-500 mb-1">Revenue</p>
        <p class="text-2xl font-light">$48.2k</p>
        <p class="text-xs text-green-500 mt-1">+8.1%</p>
      </div>
    </div>
    <div class="bg-zinc-900 border border-zinc-800/60 rounded-xl p-4">
      <p class="text-xs text-zinc-500 mb-3 tracking-widest">RECENT ACTIVITY</p>
      <div class="space-y-2.5">
        <div class="flex justify-between text-sm"><span class="text-zinc-300">Component deployed</span><span class="text-zinc-600 text-xs">2m ago</span></div>
        <div class="flex justify-between text-sm"><span class="text-zinc-300">API key updated</span><span class="text-zinc-600 text-xs">14m ago</span></div>
        <div class="flex justify-between text-sm"><span class="text-zinc-300">Preview generated</span><span class="text-zinc-600 text-xs">1h ago</span></div>
      </div>
    </div>
  </div>
</body>
</html>
\`\`\`

You can ask me to modify any part of this component.`;

// ── FileTreeNode ──────────────────────────────────────────────────────────────
function FileTreeNode({
  node, depth, selected, expanded, onSelect, onToggle,
}: {
  node: FileNode; depth: number; selected: string;
  expanded: Set<string>; onSelect: (p: string) => void; onToggle: (p: string) => void;
}) {
  const isOpen = expanded.has(node.path ?? node.name);
  const isFolder = node.type === "folder";
  const pathKey = node.path ?? node.name;
  const isActive = node.path === selected;

  const indent = depth * 12;

  return (
    <div>
      <button
        onClick={() => isFolder ? onToggle(pathKey) : onSelect(node.path!)}
        style={{
          border: "none", background: isActive ? "rgba(63,63,70,0.5)" : "transparent",
          paddingLeft: `${8 + indent}px`, fontFamily: "'Poppins', sans-serif",
          width: "100%", textAlign: "left",
        }}
        className={`flex items-center gap-1.5 py-1 pr-3 rounded transition-colors duration-100 ${
          !isActive && "hover:bg-zinc-800/30"
        }`}
      >
        {isFolder
          ? isOpen
            ? <FolderOpen size={12} className="text-zinc-500 shrink-0" />
            : <Folder size={12} className="text-zinc-600 shrink-0" />
          : <FileCode2 size={12} className="text-zinc-600 shrink-0" />
        }
        <span
          className={isActive ? "text-zinc-100" : isFolder ? "text-zinc-400" : "text-zinc-300"}
          style={{ fontSize: "0.7rem" }}
        >
          {node.name}
        </span>
        {isFolder && (
          isOpen
            ? <ChevronDown size={10} className="text-zinc-600 ml-auto" />
            : <ChevronRight size={10} className="text-zinc-600 ml-auto" />
        )}
      </button>
      {isFolder && isOpen && node.children?.map((child, i) => (
        <FileTreeNode key={i} node={child} depth={depth + 1}
          selected={selected} expanded={expanded} onSelect={onSelect} onToggle={onToggle} />
      ))}
    </div>
  );
}

// ── CodeViewer ────────────────────────────────────────────────────────────────
function CodeViewer({ content, file }: { content: string; file: string }) {
  const lines = content.split("\n");
  const ext = file.split(".").pop() ?? "";

  return (
    <div className="flex h-full overflow-hidden" style={{ fontFamily: "'JetBrains Mono','Fira Code','Cascadia Code',monospace" }}>
      {/* Line numbers */}
      <div
        className="select-none text-right shrink-0 border-r border-zinc-800/60 py-4"
        style={{ fontSize: "0.68rem", lineHeight: "1.65rem", paddingLeft: "12px", paddingRight: "12px", color: "rgba(113,113,122,0.4)", minWidth: "44px" }}
      >
        {lines.map((_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      {/* Content */}
      <pre
        className="flex-1 overflow-auto py-4 px-5 text-zinc-300"
        style={{ fontSize: "0.7rem", lineHeight: "1.65rem", margin: 0, background: "transparent", tabSize: 2 }}
      >
        {/* File header */}
        <div className="text-zinc-600 mb-4" style={{ fontSize: "0.58rem", letterSpacing: "0.08em" }}>
          // {file}  ·  .{ext}
        </div>
        {content}
      </pre>
    </div>
  );
}

// ── ChatMessage ───────────────────────────────────────────────────────────────
function ChatMessage({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end mb-3">
        <div
          className="max-w-xs rounded-xl px-3 py-2 text-zinc-100"
          style={{ background: "rgba(39,39,42,0.9)", border: "1px solid rgba(63,63,70,0.5)", fontSize: "0.75rem", lineHeight: 1.6 }}
        >
          {msg.content}
        </div>
      </div>
    );
  }

  // Parse assistant message — split on code fences
  const parts = msg.content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="flex flex-col gap-1 mb-4">
      <div className="flex items-center gap-1.5 mb-1">
        <div className="w-3.5 h-3.5 rounded-full bg-zinc-700 flex items-center justify-center">
          <span style={{ fontSize: "0.4rem", color: "#a1a1aa" }}>AI</span>
        </div>
        <span className="text-zinc-600" style={{ fontSize: "0.58rem" }}>Assistant</span>
      </div>
      {parts.map((part, i) => {
        if (part.startsWith("```")) {
          const match = part.match(/```(\w*)\n?([\s\S]*?)```/);
          const lang = match?.[1] ?? "";
          const code = match?.[2] ?? part;
          return (
            <div key={i} className="rounded-lg overflow-hidden border border-zinc-800/60" style={{ background: "rgba(9,9,11,0.8)" }}>
              {lang && (
                <div className="px-3 py-1.5 border-b border-zinc-800/50 flex items-center gap-1.5">
                  <span className="text-zinc-500" style={{ fontSize: "0.55rem", letterSpacing: "0.08em" }}>{lang.toUpperCase()}</span>
                </div>
              )}
              <pre className="px-3 py-2.5 text-zinc-300 overflow-x-auto" style={{ fontSize: "0.62rem", lineHeight: 1.6, margin: 0, fontFamily: "'JetBrains Mono','Fira Code',monospace" }}>
                {code.trim()}
              </pre>
            </div>
          );
        }
        return part.trim()
          ? <p key={i} className="text-zinc-300" style={{ fontSize: "0.75rem", lineHeight: 1.65 }}>{part.trim()}</p>
          : null;
      })}
    </div>
  );
}

// ── File System helpers ───────────────────────────────────────────────────────
async function buildDirTree(dir: FileSystemDirectoryHandle, base: string): Promise<FileNode[]> {
  const nodes: FileNode[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for await (const [name, handle] of (dir as any).entries()) {
    if (name.startsWith(".")) continue;
    const path = base ? `${base}/${name}` : name;
    if (handle.kind === "directory") {
      const children = await buildDirTree(handle, path);
      nodes.push({ name, type: "folder", path, children });
    } else {
      nodes.push({ name, type: "file", path });
    }
  }
  return nodes.sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1);
}

async function readFromDir(root: FileSystemDirectoryHandle, filePath: string): Promise<string> {
  const parts = filePath.split("/");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let cur: any = root;
  for (const part of parts.slice(0, -1)) cur = await cur.getDirectoryHandle(part);
  const fh = await cur.getFileHandle(parts[parts.length - 1]);
  const file = await fh.getFile();
  return file.text();
}

function findFirstFile(nodes: FileNode[]): string | null {
  for (const n of nodes) {
    if (n.type === "file") return n.path ?? null;
    const found = findFirstFile(n.children ?? []);
    if (found) return found;
  }
  return null;
}

// ── Main component ─────────────────────────────────────────────────────────────
export function MakeTab() {
  const [viewMode,    setViewMode]    = useState<ViewMode>("build");
  const [input,       setInput]       = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [published,   setPublished]   = useState(false);
  const [selectedFile, setSelectedFile] = useState("src/app/App.tsx");
  const [expanded,    setExpanded]    = useState<Set<string>>(
    new Set(["src", "src/app", "src/app/components", "src/styles"])
  );
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const [confirmDelete,   setConfirmDelete]   = useState<string | null>(null);

  // ── Session state ─────────────────────────────────────────────────────────
  const initSessions = () => {
    let stored = loadSessions();
    if (stored.length === 0) { const s = newSession("My Project"); stored = [s]; saveSessions(stored); }
    return stored;
  };
  const [sessions,   setSessions]   = useState<Session[]>(initSessions);
  const [activeId,   setActiveId]   = useState<string>(() => {
    const stored = localStorage.getItem(ACTIVE_KEY);
    const sessions = loadSessions();
    return (stored && sessions.find(s => s.id === stored)) ? stored : sessions[0]?.id ?? "";
  });

  const activeSession = sessions.find(s => s.id === activeId) ?? sessions[0];
  const messages    = activeSession?.messages ?? [];
  const previewHtml = activeSession?.previewHtml ?? BLANK_PREVIEW_HTML;

  const updateSession = (id: string, patch: Partial<Session>) => {
    setSessions(prev => {
      const next = prev.map(s => s.id === id ? { ...s, ...patch } : s);
      saveSessions(next);
      return next;
    });
  };

  const setMessages   = (fn: (m: Message[]) => Message[]) => updateSession(activeId, { messages: fn(messages) });
  const setPreviewHtml = (html: string) => updateSession(activeId, { previewHtml: html });

  const createSession = () => {
    const s = newSession();
    setSessions(prev => { const next = [...prev, s]; saveSessions(next); return next; });
    setActiveId(s.id);
    localStorage.setItem(ACTIVE_KEY, s.id);
    setShowProjectMenu(false);
  };

  const deleteSession = (id: string) => {
    setSessions(prev => {
      const next = prev.filter(s => s.id !== id);
      if (next.length === 0) { const s = newSession(); next.push(s); }
      saveSessions(next);
      if (activeId === id) {
        const newActive = next[0].id;
        setActiveId(newActive);
        localStorage.setItem(ACTIVE_KEY, newActive);
      }
      return next;
    });
    setConfirmDelete(null);
    setShowProjectMenu(false);
  };

  const switchSession = (id: string) => {
    setActiveId(id);
    localStorage.setItem(ACTIVE_KEY, id);
    setShowProjectMenu(false);
  };

  const clearContext = () => {
    updateSession(activeId, {
      messages: [{ id: Date.now(), role: "assistant", content: "Context cleared. What would you like to build?" }],
    });
  };

  const bottomRef   = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  // Close project menu on outside click
  useEffect(() => {
    if (!showProjectMenu) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-project-menu]")) setShowProjectMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showProjectMenu]);

  // ── Hamburger menu state ──────────────────────────────────────────────────
  const [showHamburger, setShowHamburger] = useState(false);
  const [lightMode,     setLightMode]     = useState(() => localStorage.getItem("make_light") === "1");
  const dirHandleRef = useRef<FileSystemDirectoryHandle | null>(null);
  const [customFileTree,   setCustomFileTree]   = useState<FileNode[] | null>(null);
  const [dirFileCache,     setDirFileCache]     = useState<Record<string, string>>({});

  const toggleLight = () => {
    setLightMode(v => { const n = !v; localStorage.setItem("make_light", n ? "1" : "0"); return n; });
    setShowHamburger(false);
  };

  const openFolder = async () => {
    setShowHamburger(false);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const handle = await (window as any).showDirectoryPicker({ mode: "read" });
      dirHandleRef.current = handle;
      const tree = await buildDirTree(handle, "");
      setCustomFileTree(tree);
      setDirFileCache({});
      setViewMode("code");
      if (tree.length > 0) {
        const firstFile = findFirstFile(tree);
        if (firstFile) setSelectedFile(firstFile);
      }
    } catch { /* user cancelled */ }
  };

  // Read a file from the opened directory
  useEffect(() => {
    if (!dirHandleRef.current || !selectedFile || dirFileCache[selectedFile] !== undefined) return;
    (async () => {
      try {
        const text = await readFromDir(dirHandleRef.current!, selectedFile);
        setDirFileCache(prev => ({ ...prev, [selectedFile]: text }));
      } catch { setDirFileCache(prev => ({ ...prev, [selectedFile]: `// Could not read ${selectedFile}` })); }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFile, customFileTree]);

  // Close hamburger on outside click
  useEffect(() => {
    if (!showHamburger) return;
    const handler = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-hamburger]")) setShowHamburger(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showHamburger]);

  // Global light-mode overrides: dark cursor trail + bottom nav styling
  useEffect(() => {
    const id = "make-global-light";
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (lightMode) {
      if (!el) { el = document.createElement("style"); el.id = id; document.head.appendChild(el); }
      el.textContent = [
        // cursor trail dots → dark
        `[style*="z-index: 9999"]{background:#18181b!important}`,
        // bottom nav: active icon → dark + slightly heavier; inactive → medium
        `nav button[class~="text-zinc-100"]{color:#18181b!important;font-weight:600}`,
        `nav button[class*="hover:text-zinc-400"]:not([class~="text-zinc-100"]){color:#52525b!important}`,
      ].join("\n");
    } else {
      el?.remove();
    }
    return () => { document.getElementById(id)?.remove(); };
  }, [lightMode]);

  const toggleFolder = useCallback((path: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });
  }, []);

  const extractHtml = (text: string) => {
    const m = text.match(/```html\n?([\s\S]*?)```/);
    return m?.[1] ?? null;
  };

  const streamWords = async (
    text: string, msgId: number, onDone: (full: string) => void
  ) => {
    const words = text.split(" ");
    let acc = "";
    for (const word of words) {
      acc += (acc ? " " : "") + word;
      const snap = acc;
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: snap } : m));
      await new Promise(r => setTimeout(r, 18));
    }
    onDone(acc);
  };

  const send = async () => {
    if (!input.trim() || isStreaming) return;

    const userMsg: Message = { id: Date.now(), role: "user", content: input.trim() };
    const assistantId = Date.now() + 1;
    setMessages(prev => [...prev, userMsg, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setIsStreaming(true);

    const apiKey = localStorage.getItem("make_api_key") ?? "";
    const model  = localStorage.getItem("make_model")  ?? "claude-sonnet-4-6";

    try {
      let fullText = "";

      if (apiKey.length > 10) {
        const apiMessages = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));
        const resp = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
            "content-type": "application/json",
          },
          body: JSON.stringify({ model, max_tokens: 4096, system: SYSTEM_PROMPT, messages: apiMessages }),
        });
        if (!resp.ok) throw new Error(`API error ${resp.status} — check your key in Settings`);
        const data = await resp.json();
        fullText = data.content[0]?.text ?? "";
      } else {
        fullText = MOCK_REPLY;
      }

      await streamWords(fullText, assistantId, (full) => {
        const html = extractHtml(full);
        if (html) setPreviewHtml(html);
      });
    } catch (err) {
      const errText = err instanceof Error ? err.message : "Request failed";
      setMessages(prev => prev.map(m =>
        m.id === assistantId ? { ...m, content: `⚠ ${errText}` } : m
      ));
    }

    setIsStreaming(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const displayHtml = lightMode
    ? (previewHtml === BLANK_PREVIEW_HTML ? BLANK_PREVIEW_LIGHT : applyLightPreview(previewHtml))
    : previewHtml;

  const fileContent = (dirHandleRef.current ? dirFileCache[selectedFile] : null)
    ?? FILE_CONTENTS[selectedFile]
    ?? `// ${selectedFile}\n// Source not available in this preview.`;
  const activeFileTree = customFileTree ?? FILE_TREE;

  const F = { fontFamily: "'Poppins', sans-serif" };

  return (
    <div
        className="size-full flex flex-col overflow-hidden"
        data-make-light={lightMode ? "" : undefined}
        style={{ ...F, background: lightMode ? "#f8f8f9" : undefined, color: lightMode ? "#18181b" : undefined }}
      >
        {lightMode && (
          <style>{`
            [data-make-light] { background:#f8f8f9 !important; color:#18181b !important; }
            [data-make-light] [class*="bg-zinc-95"] { background:#ebebec !important; }
            [data-make-light] [class*="bg-zinc-9"] { background:#f4f4f5 !important; }
            [data-make-light] [class*="bg-zinc-8"] { background:rgba(228,228,231,0.7) !important; }
            [data-make-light] [class*="bg-zinc-7"] { background:rgba(212,212,216,0.5) !important; }
            [data-make-light] [class*="text-zinc-1"] { color:#18181b !important; }
            [data-make-light] [class*="text-zinc-2"] { color:#27272a !important; }
            [data-make-light] [class*="text-zinc-3"] { color:#3f3f46 !important; }
            [data-make-light] [class*="text-zinc-4"] { color:#52525b !important; }
            [data-make-light] [class*="text-zinc-5"] { color:#71717a !important; }
            [data-make-light] [class*="text-zinc-6"] { color:#a1a1aa !important; }
            [data-make-light] [class*="text-zinc-7"] { color:#d4d4d8 !important; }
            [data-make-light] [class*="border-zinc-8"] { border-color:rgba(212,212,216,0.9) !important; }
            [data-make-light] [class*="border-zinc-7"] { border-color:rgba(228,228,231,0.8) !important; }
            [data-make-light] [class*="placeholder-zinc"] { color:#a1a1aa !important; }
            [data-make-light] textarea::placeholder { color:#a1a1aa !important; }
            [data-make-light] textarea { color:#18181b !important; }
            [data-make-light] [class*="bg-background"] { background:#f8f8f9 !important; }
            [data-make-light] .bg-zinc-950 { background:#ebebec !important; }
            /* Inline-style surface overrides */
            [data-make-light] [style*="rgba(18,18,20"] { background:rgba(246,246,247,0.97) !important; color:#18181b !important; }
            [data-make-light] [style*="rgba(24,24,27"] { background:rgba(244,244,245,0.9) !important; }
            [data-make-light] [style*="rgba(39,39,42"] { background:rgba(228,228,231,0.6) !important; }
            [data-make-light] [style*="rgba(9,9,11"]  { background:#f0f0f1 !important; }
            [data-make-light] [style*="#e4e4e7"]      { color:#18181b !important; }
            [data-make-light] [style*="#a1a1aa"]      { color:#52525b !important; }
            [data-make-light] [style*="#71717a"]      { color:#52525b !important; }
            [data-make-light] [style*="#52525b"]      { color:#3f3f46 !important; }
            [data-make-light] [style*="color: #e4"]   { color:#18181b !important; }
            [data-make-light] [style*="color: #a1"]   { color:#52525b !important; }
            [data-make-light] [style*="color: #71"]   { color:#52525b !important; }
            [data-make-light] [style*="color: #52"]   { color:#3f3f46 !important; }
            [data-make-light] [style*="color: #18"]   { color:#18181b !important; }
          `}</style>
        )}

      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-2.5 shrink-0 border-b border-zinc-800/50">

        {/* Far-left: hamburger menu */}
        <div className="flex items-center gap-2">
          <div className="relative" data-hamburger>
            <button
              onClick={() => setShowHamburger(v => !v)}
              style={{ border: "none", background: "transparent" }}
              className="w-7 h-7 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40 transition-colors"
            >
              <Menu size={14} />
            </button>
            {showHamburger && (
              <div
                className="absolute top-full left-0 mt-1.5 w-44 rounded-xl overflow-hidden z-50"
                style={{ background: "rgba(18,18,20,0.97)", border: "1px solid rgba(63,63,70,0.5)", backdropFilter: "blur(16px)", boxShadow: "0 16px 32px rgba(0,0,0,0.5)" }}
              >
                <button
                  onClick={openFolder}
                  style={{ border: "none", background: "transparent", ...F, width: "100%", textAlign: "left" }}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-zinc-300 hover:bg-zinc-800/50 transition-colors"
                >
                  <FolderOpenIcon size={13} className="text-zinc-500 shrink-0" />
                  <span style={{ fontSize: "0.72rem" }}>Open Folder</span>
                </button>
                <div className="h-px bg-zinc-800/60 mx-2" />
                <button
                  onClick={toggleLight}
                  style={{ border: "none", background: "transparent", ...F, width: "100%", textAlign: "left" }}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-zinc-300 hover:bg-zinc-800/50 transition-colors"
                >
                  {lightMode
                    ? <Moon size={13} className="text-zinc-500 shrink-0" />
                    : <Sun  size={13} className="text-zinc-500 shrink-0" />
                  }
                  <span style={{ fontSize: "0.72rem" }}>{lightMode ? "Dark mode" : "Light mode"}</span>
                  <span
                    className="ml-auto px-1.5 py-0.5 rounded"
                    style={{ fontSize: "0.52rem", background: lightMode ? "rgba(34,197,94,0.15)" : "rgba(63,63,70,0.4)", color: lightMode ? "#4ade80" : "#71717a" }}
                  >
                    {lightMode ? "ON" : "OFF"}
                  </span>
                </button>
              </div>
            )}
          </div>

        {/* Left: logo + project selector */}
        <div className="flex items-center gap-2 relative" data-project-menu>
          <div className="w-5 h-5 rounded bg-zinc-800 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "0.52rem", color: "#a1a1aa", fontWeight: 600 }}>M</span>
          </div>
          <button
            onClick={() => setShowProjectMenu(v => !v)}
            style={{ border: "none", background: "transparent", ...F }}
            className="flex items-center gap-1 text-zinc-300 hover:text-zinc-100 transition-colors"
          >
            <span style={{ fontSize: "0.75rem", fontWeight: 500, maxWidth: "110px" }} className="truncate">
              {activeSession?.name ?? "Project"}
            </span>
            <ChevronDownSm size={11} className="text-zinc-600 shrink-0" />
          </button>
          <span className="text-zinc-700 mx-0.5" style={{ fontSize: "0.7rem" }}>/</span>
          <span className="text-zinc-500" style={{ fontSize: "0.7rem" }}>
            {viewMode === "build" ? "Chat" : selectedFile.split("/").pop()}
          </span>

          {/* Project dropdown */}
          {showProjectMenu && (
            <div
              className="absolute top-full left-0 mt-2 w-56 rounded-xl overflow-hidden z-50"
              style={{ background: "rgba(18,18,20,0.96)", border: "1px solid rgba(63,63,70,0.5)", backdropFilter: "blur(16px)", boxShadow: "0 16px 32px rgba(0,0,0,0.5)" }}
            >
              <div className="px-3 py-2 border-b border-zinc-800/60">
                <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}>PROJECTS</span>
              </div>
              <div className="max-h-48 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
                {sessions.map(s => (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between px-3 py-2 transition-colors ${s.id === activeId ? "bg-zinc-800/60" : "hover:bg-zinc-800/30"}`}
                  >
                    <button
                      onClick={() => switchSession(s.id)}
                      style={{ border: "none", background: "transparent", ...F, flex: 1, textAlign: "left" }}
                      className="flex flex-col gap-0.5 min-w-0"
                    >
                      <span className={`truncate ${s.id === activeId ? "text-zinc-100" : "text-zinc-300"}`} style={{ fontSize: "0.72rem" }}>
                        {s.name}
                      </span>
                      <span className="text-zinc-600" style={{ fontSize: "0.58rem" }}>
                        {new Date(s.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        {" · "}{s.messages.filter(m => m.role === "user").length} msg
                      </span>
                    </button>
                    {confirmDelete === s.id ? (
                      <div className="flex items-center gap-1 ml-2 shrink-0">
                        <button onClick={() => deleteSession(s.id)}
                          style={{ border: "none", background: "rgba(239,68,68,0.15)", ...F }}
                          className="px-1.5 py-0.5 rounded text-red-400 hover:text-red-300 transition-colors"
                        >
                          <span style={{ fontSize: "0.58rem" }}>Delete</span>
                        </button>
                        <button onClick={() => setConfirmDelete(null)}
                          style={{ border: "none", background: "transparent", ...F }}
                          className="px-1.5 py-0.5 rounded text-zinc-500 hover:text-zinc-300 transition-colors"
                        >
                          <span style={{ fontSize: "0.58rem" }}>Cancel</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={e => { e.stopPropagation(); setConfirmDelete(s.id); }}
                        style={{ border: "none", background: "transparent" }}
                        className="ml-2 shrink-0 text-zinc-700 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="border-t border-zinc-800/60 p-2">
                <button
                  onClick={createSession}
                  style={{ border: "none", background: "rgba(255,255,255,0.06)", ...F, width: "100%" }}
                  className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-zinc-300 hover:text-zinc-100 transition-colors"
                >
                  <Plus size={11} />
                  <span style={{ fontSize: "0.65rem" }}>New project</span>
                </button>
              </div>
            </div>
          )}
        </div>
        </div>{/* end hamburger+project flex */}

        {/* Centre: view toggle */}
        <div className="flex items-center rounded-lg overflow-hidden border border-zinc-800/60" style={{ background: "rgba(24,24,27,0.8)" }}>
          {(["build", "code"] as ViewMode[]).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{ border: "none", ...F }}
              className={`px-3 py-1 transition-colors duration-100 ${
                viewMode === mode
                  ? "bg-zinc-700/60 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <span style={{ fontSize: "0.65rem", fontWeight: viewMode === mode ? 500 : 400 }}>
                {mode === "build" ? "Build" : "Code"}
              </span>
            </button>
          ))}
        </div>

        {/* Right: run + publish */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreviewHtml(BLANK_PREVIEW)}
            style={{ border: "1px solid rgba(63,63,70,0.5)", background: "transparent", ...F }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <RotateCcw size={11} />
            <span style={{ fontSize: "0.62rem" }}>Reset</span>
          </button>
          <button
            onClick={() => { setPublished(true); setTimeout(() => setPublished(false), 2000); }}
            style={{ border: "none", background: published ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.1)", ...F }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-zinc-100 hover:opacity-90 transition-all"
          >
            <Upload size={11} className={published ? "text-green-400" : ""} />
            <span style={{ fontSize: "0.62rem", color: published ? "#4ade80" : undefined }}>
              {published ? "Published!" : "Publish"}
            </span>
          </button>
        </div>
      </div>

      {/* ── Main split ──────────────────────────────────────────────────────── */}
      <div className="flex-1 min-h-0">
        <ResizablePanelGroup direction="horizontal" className="h-full">

          {/* Left panel */}
          <ResizablePanel defaultSize={32} minSize={20}>
            <div className="h-full flex flex-col overflow-hidden">

              {viewMode === "build" ? (
                /* ── Chat pane ── */
                <>
                  <div className="flex items-center gap-2 px-4 py-2 shrink-0 border-b border-zinc-800/40">
                    <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}>CONVERSATION</span>
                    <div className="ml-auto flex items-center gap-2">
                      {isStreaming && <Loader2 size={10} className="text-zinc-500 animate-spin" />}
                      <button
                        onClick={clearContext}
                        disabled={isStreaming}
                        title="Clear context"
                        style={{ border: "none", background: "transparent" }}
                        className="flex items-center gap-1 text-zinc-600 hover:text-zinc-400 transition-colors disabled:opacity-30"
                      >
                        <Eraser size={11} />
                        <span style={{ fontSize: "0.56rem", ...F }}>Clear</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto px-4 py-4" style={{ scrollbarWidth: "none" }}>
                    {messages.map(m => <ChatMessage key={m.id} msg={m} />)}
                    {isStreaming && messages[messages.length - 1]?.content === "" && (
                      <div className="flex gap-1 mt-1">
                        {[0, 1, 2].map(i => (
                          <div key={i} className="w-1 h-1 rounded-full bg-zinc-500 animate-bounce"
                            style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                      </div>
                    )}
                    <div ref={bottomRef} />
                  </div>
                  {/* Input bar — scoped to the conversation panel */}
                  <div className="shrink-0 border-t border-zinc-800/50 px-3 py-3">
                    <div className="flex items-end gap-2 rounded-xl border border-zinc-700/50 px-3 py-2.5"
                      style={{ background: lightMode ? "rgba(240,240,241,0.9)" : "rgba(24,24,27,0.7)", borderColor: lightMode ? "rgba(212,212,216,0.8)" : undefined }}>
                      <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKey}
                        placeholder="Ask me to build something…"
                        rows={1}
                        disabled={isStreaming}
                        className="flex-1 bg-transparent resize-none focus:outline-none placeholder-zinc-500"
                        style={{ fontSize: "0.75rem", lineHeight: 1.5, maxHeight: "100px", color: lightMode ? "#18181b" : "#e4e4e7", ...F }}
                        onInput={e => {
                          const el = e.currentTarget;
                          el.style.height = "auto";
                          el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
                        }}
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-zinc-600" style={{ fontSize: "0.56rem" }}>
                          {localStorage.getItem("make_model")?.replace("claude-", "").replace("gpt-", "") ?? "sonnet-4-6"}
                        </span>
                        <button
                          onClick={send}
                          disabled={isStreaming || !input.trim()}
                          style={{ border: "none", background: isStreaming || !input.trim() ? "rgba(63,63,70,0.5)" : "rgba(255,255,255,0.12)", ...F }}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:opacity-90 disabled:opacity-40"
                        >
                          {isStreaming
                            ? <Loader2 size={13} className="text-zinc-400 animate-spin" />
                            : <Send size={13} className="text-zinc-200" />
                          }
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* ── File tree pane ── */
                <>
                  <div className="flex items-center gap-2 px-4 py-2 shrink-0 border-b border-zinc-800/40">
                    <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}>FILES</span>
                  </div>
                  <div className="flex-1 overflow-y-auto py-2" style={{ scrollbarWidth: "none" }}>
                    {activeFileTree.map((node, i) => (
                      <FileTreeNode key={i} node={node} depth={0}
                        selected={selectedFile} expanded={expanded}
                        onSelect={setSelectedFile} onToggle={toggleFolder} />
                    ))}
                  </div>
                </>
              )}
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Right panel */}
          <ResizablePanel defaultSize={68} minSize={30}>
            <div className="h-full flex flex-col overflow-hidden">

              {viewMode === "build" ? (
                /* ── Preview pane ── */
                <>
                  <div className="flex items-center gap-2 px-4 py-2 shrink-0 border-b border-zinc-800/40">
                    <Play size={10} className="text-zinc-500" />
                    <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}>PREVIEW</span>
                    <div className="ml-auto flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-zinc-800 border border-zinc-700" />
                      <span className="w-2 h-2 rounded-full bg-zinc-800 border border-zinc-700" />
                      <span className="w-2 h-2 rounded-full bg-zinc-800 border border-zinc-700" />
                    </div>
                  </div>
                  <div className="flex-1 overflow-hidden bg-zinc-950 relative">
                    <iframe
                      srcDoc={displayHtml}
                      sandbox="allow-scripts allow-same-origin"
                      className="w-full h-full border-0"
                      title="Live preview"
                    />
                    {/* Transparent overlay — keeps host-document mousemove alive so
                        the custom cursor tracks correctly over the iframe. */}
                    <div
                      className="absolute inset-0 z-10"
                      style={{ background: "transparent", cursor: "none" }}
                    />
                  </div>
                </>
              ) : (
                /* ── Code pane ── */
                <>
                  <div className="flex items-center gap-2 px-4 py-2 shrink-0 border-b border-zinc-800/40">
                    <FileCode2 size={10} className="text-zinc-500" />
                    <span className="text-zinc-400" style={{ fontSize: "0.65rem" }}>
                      {selectedFile.split("/").pop()}
                    </span>
                    <span className="text-zinc-700 ml-auto" style={{ fontSize: "0.58rem" }}>
                      {fileContent.split("\n").length} lines
                    </span>
                  </div>
                  <div className="flex-1 overflow-hidden bg-zinc-950">
                    <CodeViewer content={fileContent} file={selectedFile} />
                  </div>
                </>
              )}
            </div>
          </ResizablePanel>

        </ResizablePanelGroup>
      </div>


    </div>
  );
}
