import { useState, useEffect } from "react";
import { Eye, EyeOff, CheckCircle2, Circle } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "./ui/select";

const F = { fontFamily: "'Poppins', sans-serif" };

const MODELS = [
  { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
  { value: "claude-opus-4-8",   label: "Claude Opus 4.8"   },
  { value: "claude-haiku-4-5",  label: "Claude Haiku 4.5"  },
  { value: "gpt-4o",            label: "GPT-4o"            },
  { value: "gpt-4o-mini",       label: "GPT-4o mini"       },
  { value: "gemini-2-0-flash",  label: "Gemini 2.0 Flash"  },
];

const PERMISSIONS = [
  { value: "read",       label: "Read only"    },
  { value: "read-write", label: "Read & Write" },
  { value: "full",       label: "Full access"  },
  { value: "restricted", label: "Restricted"   },
];

const PROVIDERS = [
  { value: "anthropic", label: "Anthropic (Claude)" },
  { value: "openai",    label: "OpenAI (GPT)"       },
];

const MAKE_MODELS: Record<string, { value: string; label: string }[]> = {
  anthropic: [
    { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
    { value: "claude-opus-4-8",   label: "Claude Opus 4.8"   },
    { value: "claude-haiku-4-5",  label: "Claude Haiku 4.5"  },
  ],
  openai: [
    { value: "gpt-4o",     label: "GPT-4o"     },
    { value: "gpt-4o-mini",label: "GPT-4o mini"},
    { value: "o1",         label: "o1"          },
  ],
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-xs text-zinc-500 uppercase" style={{ ...F, fontWeight: 500, letterSpacing: "0.08em" }}>
      {children}
    </label>
  );
}

function StyledSelect({
  value, onValueChange, items, w = "w-52",
}: {
  value: string; onValueChange: (v: string) => void;
  items: { value: string; label: string }[]; w?: string;
}) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={`${w} bg-zinc-800/60 border-zinc-700/50 text-zinc-300 text-xs hover:bg-zinc-800 transition-colors`} style={F}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-zinc-900 border-zinc-800" style={F}>
        {items.map(i => (
          <SelectItem key={i.value} value={i.value} className="text-zinc-300 text-xs focus:bg-zinc-800 focus:text-zinc-100">
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function SettingsTab() {
  const [model,      setModel]      = useState("claude-sonnet-4-6");
  const [permission, setPermission] = useState("read-write");

  // Make agent config — persisted to localStorage
  const [makeProvider, setMakeProvider] = useState(() => localStorage.getItem("make_provider") ?? "anthropic");
  const [makeModel,    setMakeModel]    = useState(() => localStorage.getItem("make_model")    ?? "claude-sonnet-4-6");
  const [makeApiKey,   setMakeApiKey]   = useState(() => localStorage.getItem("make_api_key")  ?? "");
  const [showKey,      setShowKey]      = useState(false);

  const connected = makeApiKey.length > 10;

  // Persist whenever these change
  useEffect(() => { localStorage.setItem("make_provider", makeProvider); }, [makeProvider]);
  useEffect(() => { localStorage.setItem("make_model",    makeModel);    }, [makeModel]);
  useEffect(() => { localStorage.setItem("make_api_key",  makeApiKey);   }, [makeApiKey]);

  // Reset model when provider changes
  const handleProviderChange = (v: string) => {
    setMakeProvider(v);
    setMakeModel(MAKE_MODELS[v][0].value);
  };

  return (
    <div className="size-full flex flex-col bg-background overflow-y-auto px-8 pt-10 pb-20" style={{ scrollbarWidth: "none" }}>

      {/* Header */}
      <div className="mb-8">
        <h2 className="text-zinc-100" style={{ ...F, fontWeight: 500 }}>Settings</h2>
        <p className="text-xs text-zinc-500 mt-0.5" style={{ ...F, fontWeight: 300 }}>
          Configure model, access permissions, and Make agent
        </p>
      </div>

      {/* ── General settings ── */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <SectionLabel>Model</SectionLabel>
          <StyledSelect value={model} onValueChange={setModel} items={MODELS} />
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>Permissions</SectionLabel>
          <StyledSelect value={permission} onValueChange={setPermission} items={PERMISSIONS} />
        </div>
      </div>

      <div className="mt-8 mb-8 w-52 h-px bg-zinc-800" />

      {/* ── Make agent section ── */}
      <div className="flex flex-col gap-1 mb-6">
        <div className="flex items-center gap-2">
          <h3 className="text-zinc-300" style={{ ...F, fontWeight: 500, fontSize: "0.85rem" }}>Make Agent</h3>
          <div className="flex items-center gap-1 ml-1">
            {connected
              ? <><CheckCircle2 size={11} className="text-green-500" /><span className="text-green-500" style={{ fontSize: "0.6rem" }}>Connected</span></>
              : <><Circle size={11} className="text-zinc-600" /><span className="text-zinc-600" style={{ fontSize: "0.6rem" }}>Not linked</span></>
            }
          </div>
        </div>
        <p className="text-zinc-600" style={{ fontSize: "0.68rem", ...F }}>
          Connect Claude Code, OpenCode, or any compatible AI agent to power the Make tab.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <SectionLabel>Provider</SectionLabel>
          <StyledSelect value={makeProvider} onValueChange={handleProviderChange} items={PROVIDERS} />
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>Model</SectionLabel>
          <StyledSelect value={makeModel} onValueChange={setMakeModel} items={MAKE_MODELS[makeProvider] ?? MAKE_MODELS.anthropic} />
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>API Key</SectionLabel>
          <div className="relative w-52">
            <input
              type={showKey ? "text" : "password"}
              value={makeApiKey}
              onChange={e => setMakeApiKey(e.target.value)}
              placeholder={makeProvider === "anthropic" ? "sk-ant-…" : "sk-…"}
              className="w-full bg-zinc-800/60 border border-zinc-700/50 text-zinc-300 rounded-md px-3 py-2 pr-9 focus:outline-none focus:border-zinc-600 transition-colors placeholder-zinc-700"
              style={{ fontSize: "0.72rem", ...F }}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              onClick={() => setShowKey(v => !v)}
              style={{ border: "none", background: "transparent", position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)" }}
              className="text-zinc-600 hover:text-zinc-400 transition-colors"
            >
              {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>
          </div>
          <p className="text-zinc-700" style={{ fontSize: "0.6rem", ...F }}>
            {makeProvider === "anthropic"
              ? "Get your key at console.anthropic.com"
              : "Get your key at platform.openai.com"}
          </p>
        </div>
      </div>

      <div className="mt-8 w-52 h-px bg-zinc-800" />
    </div>
  );
}
