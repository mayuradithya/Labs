# Plan: "Make" Tab — Figma Make Layout Replica

## Context
The user wants a new **Make** tab inserted between Home and Globe that replicates the Figma Make UI: a split-pane workspace with a chat/AI pane on the left and a preview or code editor on the right. Two view modes exist — **Build** (chat + preview) and **Code** (file tree + code viewer). The AI agent should be driven by the user's own Anthropic or OpenAI API key, configured in the Settings tab.

---

## Two Screenshots Decoded

| Screenshot | Mode | Left pane | Right pane |
|---|---|---|---|
| 12:10 | **Build** | Chat conversation (reasoning steps, AI responses) | Preview iframe (blank/loading) |
| 12:15 | **Code** | File tree (guidelines/, src/, App.tsx, imports/, styles/) | Code viewer (package.json contents) |

Top bar (both modes): project name, view toggle buttons, Publish button.  
Bottom bar (Build mode only): prompt `<textarea>` + Send button + model badge.

---

## Files to Create / Modify

### 1. `src/app/components/make-tab.tsx` — new file (~350 lines)

**Layout skeleton** using `ResizablePanelGroup` / `ResizablePanel` / `ResizableHandle` from `./ui/resizable` (already installed via `react-resizable-panels`):

```
┌─ Top bar ───────────────────────────────────────────────────────┐
│  Code2 icon  "Make"   [Build] [Code]  (right) [▶ Run] [Publish] │
├─ ResizablePanelGroup direction="horizontal" ────────────────────┤
│  ResizablePanel defaultSize={32}  │  ResizablePanel defaultSize={68} │
│  (Left pane)                      │  (Right pane)               │
│  Build: <ChatPane>                │  Build: <PreviewPane>       │
│  Code:  <FilePane>                │  Code:  <CodePane>          │
├─ Bottom bar (Build mode only) ──────────────────────────────────┤
│  [prompt textarea ...]  [model badge]  [Send]                   │
└─────────────────────────────────────────────────────────────────┘
```

**State:**
```ts
type ViewMode = "build" | "code"
type Message  = { role: "user" | "assistant"; content: string; ts: number }

viewMode: ViewMode            // "build" | "code"
messages: Message[]           // chat history
input: string                 // prompt textarea value
selectedFile: string          // active file in tree
isStreaming: boolean          // AI response in progress
previewHtml: string           // last AI-generated HTML shown in iframe
```

**Sub-components (all inside the same file):**

- `<ChatPane messages isStreaming />` — scrollable message list. User bubbles right-aligned zinc-800; assistant bubbles left with transparent bg + text-zinc-300. Reasoning steps shown with a faint zinc-700 italic prefix.
- `<PreviewPane html />` — `<iframe srcdoc={html} sandbox="allow-scripts" />` filling 100%. When blank, shows the matrix grid from `HomeTab` (re-used pattern) plus a centred "Preview will appear here" ghost label.
- `<FilePane selectedFile onSelect />` — static tree built from a `FILE_TREE` constant that mirrors the real project structure (`src/app/App.tsx`, `src/app/components/`, `src/styles/theme.css`, `package.json`, etc.). Folder expand/collapse via local state. File icons from lucide-react (`FileCode2`, `FolderOpen`, `Folder`).
- `<CodePane file />` — reads from a `FILE_CONTENTS` map keyed by file path. Rendered as a `<pre><code>` block with a monospace font (`JetBrains Mono, Fira Code, monospace`), dark background, horizontal scroll. Line numbers generated from content split by `\n`. No new packages — plain styled `<pre>`. The FILE_CONTENTS map holds the real content of key files (read at build time via the data constants — **not** a live filesystem read, just representative text for the demo).

**AI call function `sendToAI(messages, apiKey, model)`:**
- Uses `fetch` to `https://api.anthropic.com/v1/messages` with headers:
  - `x-api-key: apiKey`
  - `anthropic-version: 2023-06-01`
  - `anthropic-dangerous-direct-browser-access: true`
  - `content-type: application/json`
- Falls back to a mock streamed response if no API key is configured (key = "" or missing in localStorage).
- System prompt primes the assistant as a coding agent that writes React+Tailwind components.
- If the response contains a fenced ````html` or ````tsx` block, extract it and set `previewHtml`.

**API key / model** read from `localStorage`:
```ts
const apiKey = localStorage.getItem("make_api_key") ?? ""
const model  = localStorage.getItem("make_model")  ?? "claude-sonnet-4-6"
```

---

### 2. `src/app/components/settings-tab.tsx` — add "Make Agent" section

Add a third group below the existing Model + Permissions groups:

```
───  (existing divider)

MAKE AGENT                     (label)
Provider  [Anthropic ▾]        (Select: "anthropic" | "openai")
Model     [Claude Sonnet 4.6 ▾](Select: same MODELS list as existing)
API Key   [••••••••••  👁]     (Input type="password" with toggle, saved to localStorage on blur)
```

- `provider` state → stored in `localStorage("make_provider")`  
- `model` state → stored in `localStorage("make_model")`  
- `apiKey` state → stored in `localStorage("make_api_key")`  
- "Linked" indicator: small green dot + "Connected" text when `apiKey.length > 10`; otherwise zinc "Not linked"  
- No network calls in Settings — purely stores to localStorage

Use existing `Select` + `Input` from `./ui/select` and `./ui/input`.

---

### 3. `src/app/App.tsx` — add Make tab

- Add `"make"` to the `Tab` union type: `"home" | "make" | "globe" | ...`
- Insert `{ id: "make", Icon: Code2 }` between Home and Globe in `TABS` array
- Import `Code2` from `lucide-react`
- Render `{active === "make" && <MakeTab />}` in the content area
- Import `{ MakeTab } from "./components/make-tab"`

---

## Styling Conventions (matching existing tabs)

- Font: `fontFamily: "'Poppins', sans-serif"` on root div
- Top bar height: `pt-4 pb-3 px-5 shrink-0`
- Dividers: `h-px bg-zinc-800/50`
- Scrollbars: `scrollbarWidth: "none"`
- Borders between panels: `border-zinc-800/50`
- Active states: `bg-zinc-800/60`; hover: `bg-zinc-800/25`
- All font sizes via inline `style={{ fontSize: "..." }}` for fine control
- Chat assistant bubble: left side, `bg-transparent`, `text-zinc-300`
- Chat user bubble: right side, `bg-zinc-800/70 rounded-xl px-3 py-2`, `text-zinc-100`

---

## Mock fallback (no API key)

When no API key is set, `sendToAI` returns a pre-written canned response stream that simulates the assistant writing a React component step-by-step, ending with a fenced HTML block that renders in the preview. This makes the tab visually functional without configuration.

---

## Verification

1. New `Code2` icon appears in the bottom nav bar between Home and Globe.
2. Clicking Make shows the split pane with chat (left) and preview (right) in Build mode.
3. Typing a prompt and pressing Send (or Enter) streams a response into the chat.
4. Any ` ```html ` block in the response renders inside the preview iframe.
5. Clicking "Code" in the top bar switches to file tree + code viewer.
6. Clicking a file in the tree shows its (mock) content in the right pane with line numbers.
7. Settings tab → scrolling down shows the "Make Agent" section with provider/model/API key fields.
8. Entering an API key in Settings persists to localStorage and the connected indicator turns green.
9. With a real Anthropic API key, the Make tab calls the live API and streams real responses.
10. All files transform cleanly through `pnpm exec vite` (verify with the inline Vite test).
