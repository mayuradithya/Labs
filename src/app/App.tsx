import { useState } from "react";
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

const TABS: { id: Tab; Icon: typeof Home }[] = [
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
      {/* MARKER-MAKE-KIT-INVOKED */}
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
            <button
              key={id}
              onClick={() => { setActive(id); if (id !== "stocks") setStockNav(null); }}
              style={{ border: "none", outline: "none", boxShadow: "none", background: "transparent" }}
              className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 ${
                active === id ? "text-zinc-100" : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              <Icon size={14} strokeWidth={active === id ? 2 : 1.5} />
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
