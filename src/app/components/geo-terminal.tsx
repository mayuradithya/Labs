import { useEffect, useRef, useState } from "react";
import { geoOrthographic, geoPath, geoGraticule } from "d3-geo";
import { feature } from "topojson-client";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "./ui/select";
import { MapPin, Clock, Radio, X, ExternalLink } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type NewsItem = {
  id: number; region: string; title: string; summary: string; detail: string;
  time: string; severity: "high" | "medium" | "low"; lat: number; lon: number;
  imageId: string; source: string; url: string;
};
type LocalCountry = {
  name: string; isoNum: number; center: [number, number]; news: NewsItem[];
};

// ── Constants ─────────────────────────────────────────────────────────────────
const TIMEZONES = [
  { value: "UTC", label: "UTC +0:00", offset: 0 },
  { value: "GMT", label: "GMT +0:00", offset: 0 },
  { value: "IST", label: "IST +5:30", offset: 5.5 },
  { value: "CET", label: "CET +1:00", offset: 1 },
  { value: "EET", label: "EET +2:00", offset: 2 },
  { value: "MSK", label: "MSK +3:00", offset: 3 },
  { value: "JST", label: "JST +9:00", offset: 9 },
  { value: "CST", label: "CST +8:00", offset: 8 },
  { value: "EST", label: "EST -5:00", offset: -5 },
  { value: "PST", label: "PST -8:00", offset: -8 },
  { value: "AEST", label: "AEST +10:00", offset: 10 },
];

const SEVERITY_COLOR: Record<string, string> = { high: "#ef4444", medium: "#f59e0b", low: "#22c55e" };

const GLOBAL_NEWS: NewsItem[] = [
  {
    id: 1, region: "EUROPE", title: "NATO Summit Addresses Eastern Flank Security",
    summary: "Allied leaders convene to discuss reinforcement strategies amid ongoing regional tensions.",
    detail: "At the NATO summit held in Warsaw, member states agreed to bolster the eastern flank with an additional 30,000 troops and expanded air-defense coverage. The alliance also renewed commitments to defense spending targets of 2% GDP, with Poland and the Baltic states pledging to exceed that threshold by 2026.",
    time: "2h ago", severity: "high", lat: 52.2, lon: 21.0,
    imageId: "https://images.unsplash.com/photo-1608396941316-ea89219bd56e?w=600&q=80", source: "Reuters", url: "https://www.reuters.com/world/europe/",
  },
  {
    id: 2, region: "EAST ASIA", title: "South China Sea Patrol Routes Expanded",
    summary: "Naval operations intensify as multiple nations assert territorial claims in disputed waters.",
    detail: "The Philippine Coast Guard, supported by US and Japanese naval vessels, has expanded patrol corridors through the Spratly Islands following a series of confrontations with Chinese maritime militia. Beijing responded by declaring the exercises provocative and a threat to regional stability.",
    time: "4h ago", severity: "high", lat: 15.0, lon: 114.0,
    imageId: "https://images.unsplash.com/photo-1580741569354-08feedd159f9?w=600&q=80", source: "AP News", url: "https://apnews.com/hub/south-china-sea",
  },
  {
    id: 3, region: "MIDDLE EAST", title: "Ceasefire Negotiations Resume in Geneva",
    summary: "UN-brokered talks enter third round as humanitarian corridors remain contested.",
    detail: "Delegations from six nations gathered in Geneva under UN mediation to address the third round of ceasefire negotiations. Humanitarian access to civilian zones remains the central sticking point, with aid organizations reporting critical shortages of food and medical supplies in affected areas.",
    time: "6h ago", severity: "medium", lat: 33.5, lon: 36.3,
    imageId: "https://images.unsplash.com/photo-1774779685524-cc735ae11a9e?w=600&q=80", source: "BBC News", url: "https://www.bbc.com/news/world/middle_east",
  },
  {
    id: 4, region: "AFRICA", title: "Sahel Security Framework Under Review",
    summary: "Regional bloc evaluates joint counter-insurgency mandate following recent incidents.",
    detail: "The Economic Community of West African States is re-evaluating its collective defense framework after a series of military coups weakened institutional capacity across the Sahel belt. New proposals include a rapid-response force with multinational command structure and external financing commitments.",
    time: "9h ago", severity: "medium", lat: 12.5, lon: -1.5,
    imageId: "https://images.unsplash.com/photo-1651863059741-b0a7e33a7487?w=600&q=80", source: "Al Jazeera", url: "https://www.aljazeera.com/where/west-africa/",
  },
  {
    id: 5, region: "AMERICAS", title: "US–Latin America Trade Pact Advances",
    summary: "Economic cooperation framework moves to ratification phase after months of negotiation.",
    detail: "The Americas Partnership for Economic Prosperity cleared a critical legislative hurdle this week, with the US Senate voting 61–38 to advance the framework to ratification. The pact is expected to reduce tariffs across 14 sectors and establish new digital-trade corridors between North and South America.",
    time: "12h ago", severity: "low", lat: 4.7, lon: -74.1,
    imageId: "https://images.unsplash.com/photo-1496588152823-86ff7695e68f?w=600&q=80", source: "Financial Times", url: "https://www.ft.com/world/americas",
  },
  {
    id: 6, region: "CENTRAL ASIA", title: "Pipeline Infrastructure Agreement Signed",
    summary: "Five-nation accord establishes joint maintenance protocols for trans-regional energy corridors.",
    detail: "Kazakhstan, Uzbekistan, Turkmenistan, Azerbaijan and Georgia signed a landmark agreement to jointly manage the Trans-Caspian pipeline network. The deal opens an alternative export route bypassing Russian territory and is seen as a strategic alignment with European energy diversification goals.",
    time: "15h ago", severity: "low", lat: 41.3, lon: 64.6,
    imageId: "https://images.unsplash.com/photo-1714901423336-1884cd3fb50f?w=600&q=80", source: "Bloomberg", url: "https://www.bloomberg.com/energy",
  },
];

const LOCAL_COUNTRIES: LocalCountry[] = [
  {
    name: "India", isoNum: 356, center: [22.0, 78.9],
    news: [
      { id: 101, region: "INDIA", title: "India–China Border Talks Enter New Phase", summary: "Both sides agree to reduce forward deployments in disputed Himalayan sector.", detail: "Senior military commanders from India and China met for the 22nd round of Corps Commander-level talks at the Chushul–Moldo border meeting point. Both sides agreed to incremental disengagement from forward positions in the Depsang Plains, a development seen as the most significant de-escalation in five years.", time: "1h ago", severity: "high", lat: 34.5, lon: 77.6, imageId: "https://images.unsplash.com/photo-1608396941316-ea89219bd56e?w=600&q=80", source: "The Hindu", url: "https://www.thehindu.com/news/national/" },
      { id: 102, region: "INDIA", title: "Chandrayaan-4 Mission Confirmed for 2026", summary: "ISRO secures funding for lunar sample-return mission following Chandrayaan-3 success.", detail: "The Indian Space Research Organisation confirmed parliamentary approval of ₹2,104 crore in funding for Chandrayaan-4, a mission designed to collect and return lunar samples from the South Pole. The mission will use a novel ascent vehicle architecture and is planned for a late-2026 launch window.", time: "5h ago", severity: "low", lat: 13.1, lon: 80.2, imageId: "https://images.unsplash.com/photo-1749928392401-ea3c2c37ecd3?w=600&q=80", source: "NDTV", url: "https://www.ndtv.com/science" },
      { id: 103, region: "INDIA", title: "Monsoon Arrives Early; Flood Warnings Issued", summary: "Southwest monsoon reaches Kerala 11 days ahead of schedule, raising flood risk concerns.", detail: "The India Meteorological Department has issued red alerts across coastal Kerala and Karnataka as above-normal rainfall is forecast for the coming 72 hours. The early monsoon onset is attributed to a strengthening low-pressure system over the Arabian Sea, and disaster management teams are on standby across six districts.", time: "3h ago", severity: "medium", lat: 8.5, lon: 76.9, imageId: "https://images.unsplash.com/photo-1651863059741-b0a7e33a7487?w=600&q=80", source: "Indian Express", url: "https://indianexpress.com/section/india/" },
    ],
  },
  {
    name: "United States", isoNum: 840, center: [37.1, -95.7],
    news: [
      { id: 201, region: "USA", title: "Federal Reserve Signals Rate Hold Through Q3", summary: "FOMC minutes reveal consensus on maintaining current rates amid mixed inflation signals.", detail: "Minutes from the Federal Open Market Committee's latest session confirmed that a majority of members favor holding the federal funds rate steady through at least the third quarter of the year. Officials cited persistent services inflation and a resilient labor market as reasons for caution, while acknowledging that housing-cost pressures may ease in the second half.", time: "2h ago", severity: "medium", lat: 38.9, lon: -77.0, imageId: "https://images.unsplash.com/photo-1496588152823-86ff7695e68f?w=600&q=80", source: "Wall Street Journal", url: "https://www.wsj.com/economy" },
      { id: 202, region: "USA", title: "Senate Passes Defense Authorization Bill", summary: "$895B National Defense Authorization Act clears Senate 84–13 with bipartisan support.", detail: "The FY2027 National Defense Authorization Act passed with broad bipartisan support, authorizing record funding for hypersonic missile programs, nuclear deterrence modernization and Taiwan security cooperation. The bill also includes provisions for increased drone manufacturing capacity on domestic soil and a 4.5% pay raise for military personnel.", time: "6h ago", severity: "low", lat: 38.9, lon: -77.0, imageId: "https://images.unsplash.com/photo-1608396941316-ea89219bd56e?w=600&q=80", source: "Politico", url: "https://www.politico.com/congress" },
    ],
  },
  {
    name: "China", isoNum: 156, center: [35.9, 104.2],
    news: [
      { id: 301, region: "CHINA", title: "PLA Conducts Large-Scale Naval Exercises", summary: "People's Liberation Army Navy deploys carrier group in Western Pacific drills.", detail: "The Shandong carrier strike group, accompanied by six surface combatants and two submarines, conducted a 96-hour combat-readiness exercise approximately 300 nautical miles east of Taiwan. State media described the exercise as routine, but regional defense analysts noted the deployment of new YJ-21 hypersonic anti-ship missiles for the first time.", time: "3h ago", severity: "high", lat: 25.0, lon: 122.0, imageId: "https://images.unsplash.com/photo-1580741569354-08feedd159f9?w=600&q=80", source: "Global Times", url: "https://news.google.com/search?q=PLA+naval+exercises" },
      { id: 302, region: "CHINA", title: "PBOC Cuts Reserve Ratio to Stimulate Growth", summary: "Central bank reduces RRR by 25bps as GDP growth falls slightly below 5% target.", detail: "The People's Bank of China announced a 25 basis-point reduction in the reserve requirement ratio for commercial banks, releasing an estimated ¥600 billion in liquidity into the financial system. The move comes after preliminary Q2 GDP data showed annualized growth of 4.8%, marginally below the government's 5% target amid sluggish domestic consumption.", time: "8h ago", severity: "medium", lat: 39.9, lon: 116.4, imageId: "https://images.unsplash.com/photo-1496588152823-86ff7695e68f?w=600&q=80", source: "Caixin", url: "https://news.google.com/search?q=PBOC+reserve+ratio" },
    ],
  },
  {
    name: "United Kingdom", isoNum: 826, center: [54.4, -3.4],
    news: [
      { id: 401, region: "UK", title: "Bank of England Cuts Rate to 4.25%", summary: "MPC votes 6-3 for 25bps cut as inflation falls back to near-target 2.3%.", detail: "The Bank of England's Monetary Policy Committee voted six to three in favour of cutting the base rate by 25 basis points to 4.25%, citing easing inflation and softening wage growth as key factors. Governor Andrew Bailey noted that the path ahead would require careful calibration, with the committee remaining vigilant about upside inflation risks.", time: "4h ago", severity: "low", lat: 51.5, lon: -0.1, imageId: "https://images.unsplash.com/photo-1619447093155-3d646f597c91?w=600&q=80", source: "The Guardian", url: "https://www.theguardian.com/business/bankofenglandgovernor" },
      { id: 402, region: "UK", title: "UK–EU Security Pact Nears Finalisation", summary: "Post-Brexit defence and intelligence cooperation treaty expected to be signed by autumn.", detail: "UK and EU negotiators have agreed on the core structure of a comprehensive security partnership, covering defence industrial cooperation, signals intelligence sharing and joint border monitoring. The framework stops short of full re-integration into EU defence procurement channels but establishes a permanent bilateral security council.", time: "7h ago", severity: "medium", lat: 51.5, lon: -0.1, imageId: "https://images.unsplash.com/photo-1619447093155-3d646f597c91?w=600&q=80", source: "Financial Times", url: "https://www.ft.com/stream/e5533208-e5cc-4be5-aea1-c7f4efa877be" },
    ],
  },
  {
    name: "Russia", isoNum: 643, center: [61.5, 105.3],
    news: [
      { id: 501, region: "RUSSIA", title: "Ruble Stabilises After Central Bank Intervention", summary: "CBR holds emergency rate at 16% amid ongoing currency pressure and import constraints.", detail: "The Central Bank of Russia held its key interest rate at 16% following emergency deliberations triggered by renewed ruble depreciation against the dollar. The bank cited continued defence-sector spending pressures, import substitution bottlenecks and Western financial restrictions as the primary drivers of currency volatility.", time: "2h ago", severity: "high", lat: 55.8, lon: 37.6, imageId: "https://images.unsplash.com/photo-1496588152823-86ff7695e68f?w=600&q=80", source: "Interfax", url: "https://news.google.com/search?q=Russia+ruble+central+bank" },
    ],
  },
  {
    name: "Japan", isoNum: 392, center: [36.2, 138.3],
    news: [
      { id: 601, region: "JAPAN", title: "BOJ Maintains Ultra-Low Rates Amid Yen Weakness", summary: "Bank of Japan holds policy rate, signals gradual tightening path as yen touches 158.", detail: "The Bank of Japan held its policy interest rate at 0.1% but upgraded its inflation outlook, signalling readiness to tighten policy gradually over the next 12–18 months. The yen slid to a 34-year low of 158 against the dollar following the announcement, prompting verbal intervention from Finance Minister Kato.", time: "5h ago", severity: "medium", lat: 35.7, lon: 139.7, imageId: "https://images.unsplash.com/photo-1560972550-aba3456b5564?w=600&q=80", source: "Nikkei Asia", url: "https://asia.nikkei.com/Economy/Bank-of-Japan" },
    ],
  },
];

// ── Market feed data ──────────────────────────────────────────────────────────
type MarketFeedItem = { id: number; headline: string; symbol: string; symbolLabel: string; change: string; positive: boolean; time: string; country: string; };

const MARKET_FEEDS: Record<string, MarketFeedItem[]> = {
  "India": [
    { id:1, headline:"SENSEX crosses 82,000 on FII buying surge",       symbol:"^BSESN",      symbolLabel:"SENSEX",   change:"+0.42%", positive:true,  time:"1h ago", country:"India" },
    { id:2, headline:"Infosys raises FY27 guidance; shares jump 1.1%",  symbol:"INFY.NS",     symbolLabel:"INFY",     change:"+1.11%", positive:true,  time:"2h ago", country:"India" },
    { id:3, headline:"HDFC Bank NIM pressure easing, says management",  symbol:"HDFCBANK.NS", symbolLabel:"HDFCBANK", change:"-0.20%", positive:false, time:"4h ago", country:"India" },
    { id:4, headline:"Reliance Jio 5G subscribers hit 130M milestone",  symbol:"RELIANCE.NS", symbolLabel:"RELIANCE", change:"+0.50%", positive:true,  time:"6h ago", country:"India" },
  ],
  "United States": [
    { id:1, headline:"Dow Jones extends winning streak to five days",    symbol:"^DJI",        symbolLabel:"DOW",      change:"+0.84%", positive:true,  time:"2h ago", country:"United States" },
    { id:2, headline:"NVIDIA Blackwell Ultra demand 4× oversubscribed", symbol:"NVDA",        symbolLabel:"NVDA",     change:"+2.11%", positive:true,  time:"1h ago", country:"United States" },
    { id:3, headline:"Tesla Q2 deliveries miss consensus estimate",      symbol:"TSLA",        symbolLabel:"TSLA",     change:"-1.81%", positive:false, time:"4h ago", country:"United States" },
    { id:4, headline:"S&P 500 notches fifth consecutive week of gains",  symbol:"^GSPC",       symbolLabel:"S&P 500",  change:"+0.48%", positive:true,  time:"3h ago", country:"United States" },
  ],
  "China": [
    { id:1, headline:"PBOC injects ¥800B; SSE climbs on easing bets",   symbol:"^SSE",        symbolLabel:"SSE",      change:"+0.20%", positive:true,  time:"3h ago", country:"China" },
    { id:2, headline:"Tencent Hunyuan tops global AI benchmark",         symbol:"TCEHY",       symbolLabel:"TCEHY",    change:"+1.30%", positive:true,  time:"1h ago", country:"China" },
    { id:3, headline:"Alibaba cloud revenue returns to double digits",   symbol:"BABA",        symbolLabel:"BABA",     change:"-0.89%", positive:false, time:"2h ago", country:"China" },
  ],
  "United Kingdom": [
    { id:1, headline:"FTSE 100 lifted by mining surge on China stimulus", symbol:"^FTSE",      symbolLabel:"FTSE 100", change:"+0.28%", positive:true,  time:"2h ago", country:"United Kingdom" },
    { id:2, headline:"AstraZeneca Phase III cancer drug shows 42% gain", symbol:"AZN.L",      symbolLabel:"AZN",      change:"+1.45%", positive:true,  time:"1h ago", country:"United Kingdom" },
    { id:3, headline:"BP announces 5,000 more job cuts in restructure",  symbol:"BP.L",       symbolLabel:"BP",       change:"-0.60%", positive:false, time:"3h ago", country:"United Kingdom" },
  ],
  "Russia": [
    { id:1, headline:"Ruble stabilises after CBR emergency rate hold",   symbol:"MOEX",       symbolLabel:"MOEX",     change:"-0.82%", positive:false, time:"2h ago", country:"Russia" },
  ],
  "Japan": [
    { id:1, headline:"Nikkei rebounds on yen weakness and chip rally",   symbol:"^N225",      symbolLabel:"NIKKEI",   change:"+0.89%", positive:true,  time:"2h ago", country:"Japan" },
    { id:2, headline:"SoftBank Vision Fund posts first profit in 6 qtrs",symbol:"9984.T",     symbolLabel:"SFTBY",    change:"+2.34%", positive:true,  time:"1h ago", country:"Japan" },
    { id:3, headline:"Toyota unveils solid-state battery for 2028 EV",   symbol:"7203.T",     symbolLabel:"TM",       change:"+1.20%", positive:true,  time:"4h ago", country:"Japan" },
  ],
};

// ── Helpers ────────────────────────────────────────────────────────────────────
function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function lerpAngle(a: number, b: number, t: number) {
  let diff = ((b - a + 540) % 360) - 180;
  return a + diff * t;
}

function useClock(offsetHours: number) {
  const [display, setDisplay] = useState({ time: "", date: "" });
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const local = new Date(utc + offsetHours * 3600000);
      setDisplay({
        time: local.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }),
        date: local.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [offsetHours]);
  return display;
}

// ── Main Component ─────────────────────────────────────────────────────────────
type GeoProps = { onNavigateToStock?: (symbol: string, country: string) => void };
export function GeoTerminal({ onNavigateToStock }: GeoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ w: 600, h: 600 });

  // Globe state in refs (no re-render on frame)
  const rotRef = useRef<[number, number]>([0, 0]);       // [lambda, phi] d3 convention
  const targetRotRef = useRef<[number, number]>([0, 0]);
  const zoomRef = useRef(1);
  const targetZoomRef = useRef(1);
  const autoRotateRef = useRef(true);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, rot: [0, 0] as [number, number] });
  const worldFeaturesRef = useRef<GeoJSON.Feature[]>([]);
  const rafRef = useRef(0);
  const hoveredIdRef = useRef<number | null>(null);
  const activeNewsRef = useRef<NewsItem[]>(GLOBAL_NEWS);

  // UI state
  const [tz, setTz] = useState("UTC");
  const [tab, setTab] = useState<"global" | "local">("global");
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedCard, setSelectedCard] = useState<NewsItem | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const tzData = TIMEZONES.find((t) => t.value === tz) ?? TIMEZONES[0];
  const { time, date } = useClock(tzData.offset);

  const currentNews = tab === "global"
    ? GLOBAL_NEWS
    : (LOCAL_COUNTRIES.find(c => c.name === selectedCountry)?.news ?? []);

  // Keep ref in sync
  activeNewsRef.current = currentNews;

  // Load world atlas
  useEffect(() => {
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then(r => r.json())
      .then(topo => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const fc = feature(topo as any, (topo as any).objects.countries) as GeoJSON.FeatureCollection;
        worldFeaturesRef.current = fc.features;
      })
      .catch(() => { /* graceful degradation */ });
  }, []);

  // Resize observer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setCanvasSize({ w: Math.floor(width), h: Math.floor(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Country zoom
  useEffect(() => {
    if (tab === "local" && selectedCountry) {
      const c = LOCAL_COUNTRIES.find(c => c.name === selectedCountry);
      if (c) {
        targetRotRef.current = [-c.center[1], -c.center[0]];
        targetZoomRef.current = 2.2;
        autoRotateRef.current = false;
      }
    } else {
      targetZoomRef.current = 1;
      autoRotateRef.current = tab === "global";
    }
  }, [tab, selectedCountry]);

  // Mouse/drag handlers
  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY, rot: [...rotRef.current] as [number, number] };
    autoRotateRef.current = false;
  };
  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const sens = 0.35 / zoomRef.current;
    rotRef.current = [
      dragStartRef.current.rot[0] + dx * sens,
      Math.max(-85, Math.min(85, dragStartRef.current.rot[1] - dy * sens)),
    ];
    targetRotRef.current = [...rotRef.current];
  };
  const onMouseUp = () => {
    isDraggingRef.current = false;
    if (tab === "global" && !selectedCountry) autoRotateRef.current = true;
  };

  // Animation + draw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let lastTs = 0;

    const tick = (ts: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (ts - lastTs < 14) return;
      lastTs = ts;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const W = canvas.width, H = canvas.height;
      const cx = W / 2, cy = H / 2;

      // Animate zoom & rotation
      zoomRef.current = lerp(zoomRef.current, targetZoomRef.current, 0.06);
      if (autoRotateRef.current && !isDraggingRef.current) {
        rotRef.current[0] = (rotRef.current[0] + 0.1) % 360;
        targetRotRef.current[0] = rotRef.current[0];
      } else if (!isDraggingRef.current) {
        rotRef.current[0] = lerpAngle(rotRef.current[0], targetRotRef.current[0], 0.05);
        rotRef.current[1] = lerp(rotRef.current[1], targetRotRef.current[1], 0.05);
      }

      const R = Math.min(W, H) * 0.38 * zoomRef.current;
      const projection = geoOrthographic()
        .scale(R)
        .translate([cx, cy])
        .rotate([rotRef.current[0], rotRef.current[1], 0])
        .clipAngle(90);
      const pathGen = geoPath(projection).context(ctx);

      ctx.clearRect(0, 0, W, H);

      // Outer glow
      const glow = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.4);
      glow.addColorStop(0, "rgba(113,113,122,0.06)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Sphere fill + clip
      ctx.save();
      const bg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.25, 0, cx, cy, R);
      bg.addColorStop(0, "rgba(39,39,42,0.92)");
      bg.addColorStop(1, "rgba(18,18,20,0.98)");
      ctx.beginPath();
      pathGen({ type: "Sphere" } as GeoJSON.GeoJsonObject);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.clip();

      // Graticule
      const graticule = geoGraticule().step([15, 15])();
      ctx.beginPath();
      pathGen(graticule);
      ctx.strokeStyle = "rgba(113,113,122,0.13)";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Country outlines
      const selectedIso = LOCAL_COUNTRIES.find(c => c.name === selectedCountry)?.isoNum;
      for (const f of worldFeaturesRef.current) {
        ctx.beginPath();
        pathGen(f);
        if (selectedIso && Number(f.id) === selectedIso) {
          ctx.fillStyle = "rgba(161,161,170,0.18)";
          ctx.fill();
          ctx.strokeStyle = "rgba(212,212,216,0.7)";
          ctx.lineWidth = 1;
        } else {
          ctx.strokeStyle = "rgba(113,113,122,0.32)";
          ctx.lineWidth = 0.5;
        }
        ctx.stroke();
      }

      ctx.restore();

      // Sphere border
      ctx.beginPath();
      pathGen({ type: "Sphere" } as GeoJSON.GeoJsonObject);
      ctx.strokeStyle = "rgba(113,113,122,0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Event markers
      for (const item of activeNewsRef.current) {
        const [px, py] = projection([item.lon, item.lat]) ?? [null, null];
        if (px === null || py === null) continue;
        const isHovered = hoveredIdRef.current === item.id;
        const color = SEVERITY_COLOR[item.severity];

        if (isHovered) {
          ctx.beginPath();
          ctx.arc(px, py, 9, 0, Math.PI * 2);
          ctx.strokeStyle = `${color}45`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(px, py, isHovered ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.92;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [canvasSize, selectedCountry]);

  return (
    <div className="size-full flex flex-col bg-background overflow-hidden" style={{ fontFamily: "'Poppins', sans-serif" }}>

      {/* ── Top bar ───────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between px-6 pt-5 pb-3 shrink-0">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <MapPin size={10} className="text-zinc-500" />
            <span className="text-zinc-500" style={{ fontSize: "0.6rem", letterSpacing: "0.12em" }}>GLOBAL MONITOR</span>
          </div>
          <div className="text-zinc-100 tabular-nums" style={{ fontSize: "1.6rem", fontWeight: 300, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
            {time || "00:00:00"}
          </div>
          <div className="text-zinc-600" style={{ fontSize: "0.68rem" }}>{date}</div>
        </div>
        <div className="flex flex-col items-end gap-1.5 mt-1">
          <div className="flex items-center gap-1.5">
            <Clock size={10} className="text-zinc-600" />
            <span className="text-zinc-600" style={{ fontSize: "0.6rem", letterSpacing: "0.1em" }}>TIMEZONE</span>
          </div>
          <Select value={tz} onValueChange={setTz}>
            <SelectTrigger className="w-36 h-7 bg-zinc-800/50 border-zinc-700/40 text-zinc-300 hover:bg-zinc-800 transition-colors" style={{ fontSize: "0.7rem", fontFamily: "'Poppins', sans-serif" }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 z-50" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {TIMEZONES.map(t => (
                <SelectItem key={t.value} value={t.value} className="text-zinc-300 focus:bg-zinc-800 focus:text-zinc-100" style={{ fontSize: "0.7rem" }}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="h-px bg-zinc-800/50 mx-6 shrink-0" />

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">

        {/* Globe */}
        <div ref={containerRef} className="flex-1 min-w-0 relative">
          <canvas
            ref={canvasRef}
            width={canvasSize.w}
            height={canvasSize.h}
            className="absolute inset-0 w-full h-full"
            style={{ cursor: isDraggingRef.current ? "grabbing" : "grab" }}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
          />

          {/* Floating detail card */}
          {selectedCard && (
            <div
              className="absolute top-4 left-4 w-80 rounded-xl overflow-hidden z-30"
              style={{
                background: "rgba(24,24,27,0.82)",
                backdropFilter: "blur(20px) saturate(1.4)",
                border: "1px solid rgba(113,113,122,0.25)",
                boxShadow: "0 24px 48px rgba(0,0,0,0.5)",
                animation: "fadeSlideIn 0.2s ease",
              }}
            >
              {/* Card image */}
              <div className="relative w-full h-36 overflow-hidden">
                <img
                  src={selectedCard.imageId}
                  alt={selectedCard.title}
                  className="w-full h-full object-cover"
                  style={{ filter: "brightness(0.7) saturate(0.8)" }}
                />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 40%, rgba(24,24,27,0.9) 100%)" }} />
                <button
                  onClick={() => setSelectedCard(null)}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-colors"
                  style={{ background: "rgba(0,0,0,0.5)", border: "none" }}
                >
                  <X size={12} className="text-zinc-300" />
                </button>
                <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: SEVERITY_COLOR[selectedCard.severity] }} />
                  <span className="text-zinc-400" style={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}>{selectedCard.region}</span>
                </div>
              </div>

              {/* Card body */}
              <div className="p-4">
                <h3 className="text-zinc-100 leading-snug mb-2" style={{ fontSize: "0.82rem", fontWeight: 500 }}>
                  {selectedCard.title}
                </h3>
                <p className="text-zinc-400 leading-relaxed mb-4" style={{ fontSize: "0.7rem" }}>
                  {selectedCard.detail}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600" style={{ fontSize: "0.62rem" }}>
                    {selectedCard.source} · {selectedCard.time}
                  </span>
                  <a
                    href={selectedCard.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md text-zinc-300 hover:text-zinc-100 transition-colors"
                    style={{ background: "rgba(113,113,122,0.2)", fontSize: "0.68rem", border: "none" }}
                  >
                    <span>Learn more</span>
                    <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Sidebar ─────────────────────────────────────────────────────── */}
        <div className="w-72 shrink-0 flex flex-col border-l border-zinc-800/50 overflow-hidden">

          {/* Tab bar */}
          <div className="flex shrink-0 border-b border-zinc-800/40">
            {(["global", "local"] as const).map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setSelectedCard(null); }}
                style={{ border: "none", background: "transparent" }}
                className={`flex-1 py-3 transition-colors ${tab === t ? "text-zinc-100 border-b border-zinc-400" : "text-zinc-600 hover:text-zinc-400"}`}
              >
                <span style={{ fontSize: "0.62rem", letterSpacing: "0.1em" }}>
                  {t === "global" ? "GLOBAL FEED" : "LOCAL FEED"}
                </span>
              </button>
            ))}
          </div>

          {/* Local country selector */}
          {tab === "local" && (
            <div className="px-4 py-3 border-b border-zinc-800/40 shrink-0">
              <Select value={selectedCountry} onValueChange={v => { setSelectedCountry(v); setSelectedCard(null); }}>
                <SelectTrigger className="w-full h-8 bg-zinc-800/50 border-zinc-700/40 text-zinc-300 hover:bg-zinc-800 transition-colors" style={{ fontSize: "0.72rem", fontFamily: "'Poppins', sans-serif" }}>
                  <SelectValue placeholder="Select country…" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800 z-50" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  {LOCAL_COUNTRIES.map(c => (
                    <SelectItem key={c.name} value={c.name} className="text-zinc-300 focus:bg-zinc-800 focus:text-zinc-100" style={{ fontSize: "0.72rem" }}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Feed header */}
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800/40 shrink-0">
            <Radio size={9} className="text-zinc-500" />
            <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.12em" }}>
              {tab === "global" ? "LIVE FEEDS" : selectedCountry ? `${selectedCountry.toUpperCase()} FEEDS` : "SELECT A COUNTRY"}
            </span>
            {tab === "global" && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />}
          </div>

          {/* News cards */}
          <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
            {currentNews.length === 0 && (
              <div className="flex items-center justify-center h-32 text-zinc-700" style={{ fontSize: "0.7rem" }}>
                {tab === "local" ? "Select a country to view local feeds" : "No feeds available"}
              </div>
            )}
            {currentNews.map(item => (
              <div
                key={item.id}
                onClick={() => setSelectedCard(selectedCard?.id === item.id ? null : item)}
                onMouseEnter={() => { setHoveredId(item.id); hoveredIdRef.current = item.id; }}
                onMouseLeave={() => { setHoveredId(null); hoveredIdRef.current = null; }}
                className={`px-4 py-3.5 border-b border-zinc-800/40 transition-colors duration-150 ${
                  selectedCard?.id === item.id ? "bg-zinc-800/60" : hoveredId === item.id ? "bg-zinc-800/40" : "hover:bg-zinc-800/20"
                }`}
                style={{ cursor: "pointer" }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: SEVERITY_COLOR[item.severity] }} />
                    <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.12em", fontWeight: 500 }}>{item.region}</span>
                  </div>
                  <span className="text-zinc-600" style={{ fontSize: "0.58rem" }}>{item.time}</span>
                </div>
                <p className={`text-xs leading-snug mb-1 transition-colors ${selectedCard?.id === item.id || hoveredId === item.id ? "text-zinc-100" : "text-zinc-300"}`} style={{ fontWeight: 400 }}>
                  {item.title}
                </p>
                <p className="text-zinc-600 leading-relaxed" style={{ fontSize: "0.67rem" }}>
                  {item.summary}
                </p>
              </div>
            ))}

            {/* ── Market feed (local tab only) ── */}
            {tab === "local" && selectedCountry && MARKET_FEEDS[selectedCountry] && (
              <>
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800/40 mt-1 bg-zinc-900/40 sticky top-0">
                  <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.12em" }}>MARKET FEED</span>
                  <span className="ml-auto text-zinc-700" style={{ fontSize: "0.56rem" }}>→ Stocks tab</span>
                </div>
                {MARKET_FEEDS[selectedCountry].map(mf => (
                  <button
                    key={mf.id}
                    onClick={() => onNavigateToStock?.(mf.symbol, mf.country)}
                    style={{ border: "none", background: "transparent", width: "100%", textAlign: "left" }}
                    className="px-4 py-3 border-b border-zinc-800/30 hover:bg-zinc-800/30 transition-colors duration-100"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-zinc-300 leading-snug flex-1" style={{ fontSize: "0.72rem", fontWeight: 400 }}>
                        {mf.headline}
                      </p>
                      <span style={{ fontSize: "0.65rem", color: mf.positive ? "#22c55e" : "#ef4444", fontWeight: 500, flexShrink: 0 }}>
                        {mf.change}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-zinc-600" style={{ fontSize: "0.58rem" }}>{mf.symbolLabel}</span>
                      <span className="text-zinc-700" style={{ fontSize: "0.56rem" }}>{mf.time}</span>
                    </div>
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
