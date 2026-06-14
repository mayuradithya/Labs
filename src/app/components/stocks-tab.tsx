import { useState, useEffect, useRef } from "react";
import { Search, TrendingUp, TrendingDown } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "./ui/select";

// ── Types ─────────────────────────────────────────────────────────────────────
type StockNews = {
  id: number;
  title: string;
  source: string;
  time: string;
  summary: string;
  url: string;
};

type Stock = {
  symbol: string;
  name: string;
  shortName: string;
  price: number;
  change: number;
  pct: number;
  volume: string;
  mktCap?: string;
  open: number;
  high: number;
  low: number;
  sparkSeed: number; // deterministic sparkline seed
  news: StockNews[];
};

type CountryMarket = {
  currency: string;
  currencySymbol: string;
  exchange: string;
  stocks: Stock[];
};

// ── Deterministic sparkline ───────────────────────────────────────────────────
function genSparkline(seed: number, up: boolean, n = 14): number[] {
  let s = seed >>> 0;
  const rng = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 0xffffffff; };
  const pts: number[] = [];
  let v = 50;
  for (let i = 0; i < n; i++) {
    v = Math.max(8, Math.min(92, v + (rng() - (up ? 0.42 : 0.58)) * 10));
    pts.push(v);
  }
  return pts;
}

function SparkLine({ seed, positive, w = 52, h = 22 }: { seed: number; positive: boolean; w?: number; h?: number }) {
  const data = genSparkline(seed, positive);
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    h - 2 - ((v - min) / range) * (h - 4),
  ]);
  const linePath = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  const fillPath = `${linePath}L${w},${h}L0,${h}Z`;
  const color = positive ? "#22c55e" : "#ef4444";
  return (
    <svg width={w} height={h} className="shrink-0">
      <path d={fillPath} fill={`${color}18`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Mock data (Yahoo Finance structure, mocked due to browser CORS) ────────────
// Real Yahoo Finance endpoint: https://query1.finance.yahoo.com/v7/finance/quote?symbols=SYMBOL
// Use a server-side proxy to call this without CORS restrictions.

const MARKETS: Record<string, CountryMarket> = {
  "United States": {
    currency: "USD", currencySymbol: "$", exchange: "NYSE / NASDAQ",
    stocks: [
      { symbol: "^DJI",  shortName: "Dow Jones",  name: "Dow Jones Industrial Average", price: 42_318.45, change: 353.61,  pct: 0.84,  open: 41964.84, high: 42_401.12, low: 41_958.20, volume: "352M",   mktCap: "—",     sparkSeed: 1001,
        news: [
          { id:1, title:"Dow Jones Surges on Strong Jobs Data, Extends Weekly Gains", source:"Reuters",        time:"2h ago",  summary:"The Dow climbed for a third consecutive session after non-farm payrolls topped forecasts, signalling resilience in the US labour market despite persistent inflation.", url:"https://www.reuters.com/markets/us/" },
          { id:2, title:"Blue-Chip Rally: Why Industrials Are Leading the Charge",    source:"Bloomberg",       time:"5h ago",  summary:"Industrial conglomerates and defence contractors drove Thursday's Dow outperformance, with analysts pointing to infrastructure spending commitments in the latest Congressional budget.", url:"https://www.bloomberg.com/markets" },
          { id:3, title:"Fed Officials Signal Patience; Markets Respond Positively",  source:"WSJ",             time:"8h ago",  summary:"Two Federal Reserve governors reiterated a 'data-dependent' stance at a New York forum, easing fears of an imminent rate hike and fuelling a broad equity rally.", url:"https://www.wsj.com/economy" },
          { id:4, title:"Dow Technicals: Key Support Holds at 41,800; What Next?",   source:"MarketWatch",     time:"11h ago", summary:"Technical analysts highlight the 41,800 level as critical near-term support, with a breakout above 42,500 potentially opening the path to fresh all-time highs.", url:"https://www.marketwatch.com" },
        ]},
      { symbol: "^GSPC", shortName: "S&P 500",    name: "Standard & Poor's 500",        price: 5_892.34,  change: 28.17,   pct: 0.48,  open: 5864.17,  high: 5_910.40, low: 5_858.60, volume: "4.1B",   mktCap: "—",     sparkSeed: 1002,
        news: [
          { id:1, title:"S&P 500 Notches Fifth Consecutive Week of Gains",            source:"CNBC",            time:"1h ago",  summary:"Broad-based buying in technology and healthcare lifted the S&P 500, with all 11 sectors finishing in positive territory for the first time since February.", url:"https://www.cnbc.com/markets/" },
          { id:2, title:"AI Infrastructure Boom Fuels Large-Cap Tech Surge",         source:"Financial Times", time:"4h ago",  summary:"Capital expenditure announcements from the hyperscaler cohort reinforced investor confidence in AI-driven earnings growth, propelling the information technology sector 1.4% higher.", url:"https://www.ft.com/markets" },
          { id:3, title:"Earnings Season Preview: Q2 Expectations Remain Elevated",  source:"Goldman Sachs",   time:"9h ago",  summary:"Goldman Sachs equity research projects S&P 500 Q2 EPS growth of 9.2% year-over-year, with technology and communications services expected to lead upside surprises.", url:"https://www.gsam.com/content/gsam/us/en/advisors/market-insights.html" },
        ]},
      { symbol: "^IXIC", shortName: "NASDAQ",      name: "NASDAQ Composite",             price: 19_142.78, change: 124.45,  pct: 0.65,  open: 19018.33, high: 19_203.10, low: 18_994.80, volume: "6.8B",   mktCap: "—",     sparkSeed: 1003,
        news: [
          { id:1, title:"NASDAQ Hits 7-Week High as Semis and AI Names Rally Hard",   source:"Reuters",         time:"3h ago",  summary:"A broad tech rally centred on semiconductor and AI infrastructure names pushed the NASDAQ to its highest close since late April, with volume running 18% above the 30-day average.", url:"https://www.reuters.com/markets/us/" },
          { id:2, title:"Options Expiry Alert: Heavy Positioning at 19,000 Strike",   source:"Bloomberg",       time:"6h ago",  summary:"Derivatives desks flagged significant open interest at the 19,000 call strike ahead of Friday's monthly expiry, suggesting the level may act as a magnet into the close.", url:"https://www.bloomberg.com/markets" },
        ]},
      { symbol: "AAPL",  shortName: "AAPL",        name: "Apple Inc.",                   price: 218.24,    change: -0.69,   pct: -0.32, open: 218.93,   high: 220.10,   low: 217.80,   volume: "52.3M",  mktCap: "$3.34T", sparkSeed: 1004,
        news: [
          { id:1, title:"Apple Intelligence Expansion: 12 New Languages Confirmed",   source:"9to5Mac",         time:"2h ago",  summary:"Apple confirmed that its on-device AI suite will expand to 12 additional languages with iOS 18.4, opening significant new markets in Europe and South Asia.", url:"https://9to5mac.com" },
          { id:2, title:"AAPL: Morgan Stanley Raises PT to $260 on Services Margin",  source:"Morgan Stanley",  time:"7h ago",  summary:"Morgan Stanley raised its Apple price target, citing structurally improving services gross margins and a faster-than-expected attach rate for Apple Intelligence features.", url:"https://news.google.com/search?q=AAPL+stock" },
        ]},
      { symbol: "MSFT",  shortName: "MSFT",        name: "Microsoft Corporation",        price: 442.68,    change: 5.32,    pct: 1.22,  open: 437.36,   high: 444.90,   low: 436.80,   volume: "18.7M",  mktCap: "$3.29T", sparkSeed: 1005,
        news: [
          { id:1, title:"Microsoft Azure Revenue Beats; Copilot Momentum Accelerates", source:"Reuters",        time:"1h ago",  summary:"Azure cloud revenue grew 31% year-on-year, topping the 29% analyst consensus, with management attributing ~8 percentage points of growth to AI workloads.", url:"https://www.reuters.com/technology/" },
          { id:2, title:"MSFT Secures $4B US Defence Cloud Contract Expansion",       source:"Bloomberg",       time:"6h ago",  summary:"Microsoft expanded its cloud services agreement with the US Department of Defence, adding classified workload capabilities to the existing JEDI-successor contract.", url:"https://www.bloomberg.com/technology" },
        ]},
      { symbol: "NVDA",  shortName: "NVDA",        name: "NVIDIA Corporation",           price: 1_312.44,  change: 27.18,   pct: 2.11,  open: 1285.26,  high: 1_321.80, low: 1_282.40, volume: "42.1M",  mktCap: "$3.23T", sparkSeed: 1006,
        news: [
          { id:1, title:"NVIDIA Blackwell Ultra Demand Exceeds Supply Through 2025",   source:"CNBC",            time:"30m ago", summary:"TSMC confirmed allocation constraints on CoWoS-L packaging, limiting NVIDIA's ability to fully meet Blackwell Ultra orders. Pre-orders are reportedly 4x oversubscribed.", url:"https://www.cnbc.com/technology/" },
          { id:2, title:"Sovereign AI Deals: NVIDIA Signs Four National Data Centre MOUs", source:"FT",          time:"5h ago",  summary:"NVIDIA announced memorandums of understanding with four governments for national AI infrastructure buildouts, each involving multi-year GPU procurement commitments.", url:"https://www.ft.com/technology" },
        ]},
      { symbol: "TSLA",  shortName: "TSLA",        name: "Tesla Inc.",                   price: 172.34,    change: -3.18,   pct: -1.81, open: 175.52,   high: 176.40,   low: 171.80,   volume: "89.4M",  mktCap: "$548B",  sparkSeed: 1007,
        news: [
          { id:1, title:"Tesla Q2 Deliveries Miss Consensus for Third Straight Quarter", source:"Reuters",       time:"4h ago",  summary:"Tesla delivered 435,000 vehicles in Q2, below the 461,000 analyst consensus, with the miss attributed to factory retooling for the refreshed Model Y and Cybertruck production ramp challenges.", url:"https://www.reuters.com/business/autos/" },
          { id:2, title:"Musk's xAI Integration Plans Raise Tesla Governance Concerns", source:"WSJ",           time:"9h ago",  summary:"Institutional investors are pressing Tesla's board over potential conflicts of interest as Elon Musk explores deeper technology integrations between Tesla and xAI.", url:"https://www.wsj.com/business" },
        ]},
    ],
  },
  "India": {
    currency: "INR", currencySymbol: "₹", exchange: "BSE / NSE",
    stocks: [
      { symbol: "^BSESN", shortName: "SENSEX",     name: "BSE Sensex",                  price: 82_109.15, change: 341.28,  pct: 0.42,  open: 81767.87, high: 82_289.40, low: 81_740.10, volume: "—",      mktCap: "—",     sparkSeed: 2001,
        news: [
          { id:1, title:"Sensex Surges 341 Points; Metals and IT Lead Gains",           source:"Economic Times", time:"1h ago", summary:"The Sensex extended its winning streak to a fifth consecutive session, driven by strong FII inflows and positive macro data showing manufacturing PMI above expectations.", url:"https://economictimes.indiatimes.com/markets" },
          { id:2, title:"India Q1 GDP Data Due; Markets Cautiously Optimistic",         source:"Mint",          time:"5h ago",  summary:"Economists polled by Reuters forecast Q1 GDP growth of 7.1%, which if confirmed would make India the fastest-growing major economy for the second successive quarter.", url:"https://www.livemint.com/markets" },
          { id:3, title:"RBI Holds Rates; Signals Easing Bias for August Meet",         source:"Business Standard", time:"8h ago", summary:"The Reserve Bank of India's MPC voted 4-2 to hold the repo rate at 6.5%, but the minutes reveal a stronger shift toward accommodation, raising expectations of a 25bps cut in August.", url:"https://www.business-standard.com/finance/news" },
        ]},
      { symbol: "^NSEI",  shortName: "NIFTY 50",   name: "NIFTY 50 Index",              price: 24_968.35, change: 94.15,   pct: 0.38,  open: 24874.20, high: 25_024.80, low: 24_862.40, volume: "—",      mktCap: "—",     sparkSeed: 2002,
        news: [
          { id:1, title:"NIFTY Hits 4-Month High as Financials Outperform",             source:"Business Standard", time:"2h ago", summary:"Private sector banks led the NIFTY's advance, with HDFC Bank and ICICI Bank posting intraday gains of over 1.5% amid rising credit growth data and improving asset quality metrics.", url:"https://www.business-standard.com/markets/news" },
        ]},
      { symbol: "RELIANCE.NS", shortName: "Reliance", name: "Reliance Industries",      price: 2_947.85,  change: 14.60,   pct: 0.50,  open: 2933.25,  high: 2_964.40, low: 2_929.80,  volume: "4.2M",  mktCap: "₹19.9T", sparkSeed: 2003,
        news: [
          { id:1, title:"Reliance Jio 5G Subscriber Count Crosses 130 Million",         source:"Economic Times", time:"3h ago", summary:"Reliance Jio confirmed its 5G subscriber base crossed 130 million, with management guiding for monetisation through premium tiered plans beginning Q3.", url:"https://economictimes.indiatimes.com/tech/technology" },
          { id:2, title:"Reliance New Energy: Gigafactory II Breaks Ground in Gujarat", source:"Mint",           time:"8h ago",  summary:"Reliance's green energy arm broke ground on its second solar module gigafactory in Jamnagar, part of the ₹75,000 crore clean energy investment commitment.", url:"https://www.livemint.com/companies" },
        ]},
      { symbol: "TCS.NS",  shortName: "TCS",        name: "Tata Consultancy Services",  price: 3_562.40,  change: 24.85,   pct: 0.70,  open: 3537.55,  high: 3_578.20, low: 3_531.60,  volume: "1.8M",  mktCap: "₹12.9T", sparkSeed: 2004,
        news: [
          { id:1, title:"TCS Q1 Deal Wins at ₹11,500 Crore; North America Recovers",   source:"Business Standard", time:"2h ago", summary:"TCS reported a total contract value of ₹11,500 crore for Q1, with the North American vertical rebounding after two quarters of weak order intake, driven by banking-sector modernisation contracts.", url:"https://www.business-standard.com/companies/tcs-news" },
        ]},
      { symbol: "INFY.NS", shortName: "Infosys",    name: "Infosys Limited",            price: 1_478.65,  change: 16.20,   pct: 1.11,  open: 1462.45,  high: 1_487.30, low: 1_459.80,  volume: "5.6M",  mktCap: "₹6.2T",  sparkSeed: 2005,
        news: [
          { id:1, title:"Infosys Raises FY27 Revenue Guidance to 7–9% on AI Projects",  source:"Economic Times", time:"1h ago", summary:"Infosys raised its fiscal 2027 revenue growth guidance to 7–9% in constant currency, citing an accelerating pipeline of AI-enabled transformation deals across the BFSI and retail verticals.", url:"https://economictimes.indiatimes.com/tech/ites" },
        ]},
      { symbol: "HDFCBANK.NS", shortName: "HDFC Bank", name: "HDFC Bank Limited",       price: 1_751.30,  change: -3.50,   pct: -0.20, open: 1754.80,  high: 1_762.40, low: 1_747.20,  volume: "6.1M",  mktCap: "₹13.3T", sparkSeed: 2006,
        news: [
          { id:1, title:"HDFC Bank Merger Synergies on Track; NIM Pressure Easing",     source:"Mint",           time:"4h ago",  summary:"HDFC Bank management guided that post-merger integration costs have peaked, with net interest margin compression expected to stabilise in the next two quarters as loan-to-deposit ratios normalise.", url:"https://www.livemint.com/companies/news" },
        ]},
    ],
  },
  "United Kingdom": {
    currency: "GBP", currencySymbol: "£", exchange: "London Stock Exchange",
    stocks: [
      { symbol: "^FTSE",  shortName: "FTSE 100",   name: "FTSE 100 Index",              price: 8_428.34,  change: 23.62,   pct: 0.28,  open: 8404.72,  high: 8_448.60, low: 8_398.20,  volume: "—",     mktCap: "—",     sparkSeed: 3001,
        news: [
          { id:1, title:"FTSE 100 Gains as Mining Giants Surge on China Stimulus Hopes", source:"Guardian",      time:"2h ago",  summary:"Rio Tinto and BHP led FTSE 100 gainers after Beijing's state planner announced targeted infrastructure stimulus, boosting base metal prices and lifting the mining-heavy UK benchmark.", url:"https://www.theguardian.com/business/markets" },
          { id:2, title:"Bank of England Rate Cut Path Boosts UK Mid-Caps",              source:"FT",             time:"6h ago",  summary:"Expectations of two further Bank of England rate cuts before year-end supported the broader UK equity market, with domestically-focused mid-caps in the FTSE 250 outperforming large-caps.", url:"https://www.ft.com/markets" },
        ]},
      { symbol: "BP.L",   shortName: "BP",          name: "BP plc",                     price: 443.25,    change: -2.68,   pct: -0.60, open: 445.93,   high: 447.20,   low: 441.80,    volume: "18.9M", mktCap: "£82.4B", sparkSeed: 3002,
        news: [
          { id:1, title:"BP Axes 5,000 More Jobs in Fresh Efficiency Drive",             source:"BBC News",       time:"3h ago",  summary:"BP announced a further 5,000 job cuts globally as part of its restructuring programme, as the company refocuses capital on upstream oil and gas following a strategic pivot away from some renewables targets.", url:"https://www.bbc.com/news/business" },
        ]},
      { symbol: "SHEL.L", shortName: "Shell",        name: "Shell plc",                 price: 2_564.50,  change: 10.20,   pct: 0.40,  open: 2554.30,  high: 2_578.80, low: 2_550.40,  volume: "9.8M",  mktCap: "£162B",  sparkSeed: 3003,
        news: [
          { id:1, title:"Shell's LNG Trading Arm Posts Record Quarterly Profit",         source:"FT",             time:"5h ago",  summary:"Shell's integrated gas and LNG trading division delivered a record quarterly EBITDA, benefiting from elevated Asian spot LNG prices and volatility in European gas markets.", url:"https://www.ft.com/companies/shell" },
        ]},
      { symbol: "HSBA.L", shortName: "HSBC",         name: "HSBC Holdings plc",         price: 685.20,    change: 5.48,    pct: 0.81,  open: 679.72,   high: 688.40,   low: 678.60,    volume: "22.4M", mktCap: "£128B",  sparkSeed: 3004,
        news: [
          { id:1, title:"HSBC Asia Revenue Beats as Wealth Flows Accelerate",            source:"Reuters",        time:"2h ago",  summary:"HSBC's Asia Pacific segment delivered revenue growth of 12% year-on-year in Q1, driven by record wealth management inflows from Hong Kong and Singapore-based ultra-high-net-worth clients.", url:"https://www.reuters.com/business/finance/" },
        ]},
      { symbol: "AZN.L",  shortName: "AstraZeneca",  name: "AstraZeneca plc",           price: 12_842.00, change: 184.00,  pct: 1.45,  open: 12658.00, high: 12_894.00, low: 12_638.00, volume: "2.1M",  mktCap: "£201B",  sparkSeed: 3005,
        news: [
          { id:1, title:"AstraZeneca Phase III Cancer Drug Shows 42% Efficacy Uplift",   source:"Reuters",        time:"1h ago",  summary:"AstraZeneca's late-stage LAURA trial for its EGFR-targeted lung cancer therapy demonstrated a 42% improvement in progression-free survival versus standard of care, bolstering the drug's path to regulatory approval.", url:"https://www.reuters.com/business/healthcare-pharmaceuticals/" },
        ]},
    ],
  },
  "Japan": {
    currency: "JPY", currencySymbol: "¥", exchange: "Tokyo Stock Exchange",
    stocks: [
      { symbol: "^N225",  shortName: "Nikkei 225",  name: "Nikkei 225 Index",           price: 38_742.15, change: 342.90,  pct: 0.89,  open: 38399.25, high: 38_840.60, low: 38_378.40, volume: "—",     mktCap: "—",     sparkSeed: 4001,
        news: [
          { id:1, title:"Nikkei Rebounds on Yen Weakness and Chip-Sector Rally",         source:"Nikkei Asia",    time:"2h ago",  summary:"A fresh slide in the yen to 157 per dollar lifted exporters across the Nikkei, while global chip sentiment — buoyed by NVIDIA's strong outlook — propelled semiconductor equipment names sharply higher.", url:"https://asia.nikkei.com/Markets/Japan-markets" },
          { id:2, title:"BOJ Policymakers Split on Pace of Normalisation",               source:"Reuters",        time:"6h ago",  summary:"Minutes from the Bank of Japan's May meeting showed a deepening split among board members over the pace of rate normalisation, with hawks pointing to services inflation while doves flagged global demand risks.", url:"https://www.reuters.com/markets/japan/" },
        ]},
      { symbol: "7203.T", shortName: "Toyota",       name: "Toyota Motor Corporation",  price: 3_248.00,  change: 38.50,   pct: 1.20,  open: 3209.50,  high: 3_262.00, low: 3_204.00,  volume: "7.2M",  mktCap: "¥52.8T", sparkSeed: 4002,
        news: [
          { id:1, title:"Toyota Unveils Next-Gen Solid-State Battery for 2028 Launch",   source:"Nikkei Asia",    time:"4h ago",  summary:"Toyota showcased its fourth-generation solid-state battery prototype, targeting a 1,200 km range and 10-minute fast charge for mass-market EVs entering production in 2028.", url:"https://asia.nikkei.com/Business/Automobiles" },
        ]},
      { symbol: "6758.T", shortName: "Sony",         name: "Sony Group Corporation",    price: 2_689.50,  change: -10.80,  pct: -0.40, open: 2700.30,  high: 2_710.00, low: 2_683.00,  volume: "3.8M",  mktCap: "¥17.1T", sparkSeed: 4003,
        news: [
          { id:1, title:"Sony PlayStation 6 Confirmed for Holiday 2027 Window",          source:"Reuters",        time:"3h ago",  summary:"Sony Interactive Entertainment CEO confirmed the PlayStation 6 is targeted for the 2027 holiday season, with hardware specs including a custom AMD GPU exceeding 20 teraflops of compute performance.", url:"https://www.reuters.com/technology/" },
        ]},
      { symbol: "9984.T", shortName: "SoftBank",     name: "SoftBank Group Corp.",      price: 9_812.00,  change: 224.00,  pct: 2.34,  open: 9588.00,  high: 9_862.00, low: 9_574.00,  volume: "12.4M", mktCap: "¥17.0T", sparkSeed: 4004,
        news: [
          { id:1, title:"SoftBank Vision Fund Posts First Profit in Six Quarters",       source:"Nikkei Asia",    time:"1h ago",  summary:"SoftBank Group reported its Vision Fund returned to profitability for the first time in six quarters, driven by valuation gains at AI portfolio companies and a partial IPO unlock.", url:"https://asia.nikkei.com/Companies/SoftBank-Group" },
        ]},
    ],
  },
  "Germany": {
    currency: "EUR", currencySymbol: "€", exchange: "Frankfurt Stock Exchange",
    stocks: [
      { symbol: "^GDAXI", shortName: "DAX",          name: "DAX Performance Index",     price: 18_862.42, change: 105.24,  pct: 0.56,  open: 18757.18, high: 18_912.60, low: 18_740.80, volume: "—",     mktCap: "—",     sparkSeed: 5001,
        news: [
          { id:1, title:"DAX at Record High as ECB Rate Cut Bets Firm Up",               source:"Reuters",        time:"2h ago",  summary:"The DAX set a new all-time high as swap markets priced in two 25bps ECB cuts before year-end, with export-oriented industrials and financials leading the advance.", url:"https://www.reuters.com/markets/europe/" },
          { id:2, title:"Germany Manufacturing PMI Edges Above 50 for First Time in 18 Months", source:"FT",      time:"7h ago",  summary:"Germany's manufacturing PMI rose to 50.4 in May, crossing the expansion threshold for the first time since October 2022 and suggesting the industrial sector recession may have bottomed.", url:"https://www.ft.com/world/europe" },
        ]},
      { symbol: "SAP.DE", shortName: "SAP",           name: "SAP SE",                   price: 178.42,    change: 3.14,    pct: 1.79,  open: 175.28,   high: 179.60,   low: 174.90,    volume: "3.2M",  mktCap: "€218B",  sparkSeed: 5002,
        news: [
          { id:1, title:"SAP Business AI Cloud Suite Crosses 500 Enterprise Clients",     source:"Bloomberg",      time:"3h ago",  summary:"SAP's Business AI suite, embedded across its S/4HANA and cloud ERP offerings, surpassed 500 enterprise clients, reinforcing the company's positioning as Europe's leading enterprise software AI vendor.", url:"https://www.bloomberg.com/technology" },
        ]},
      { symbol: "VOW3.DE", shortName: "Volkswagen",  name: "Volkswagen AG",             price: 108.56,    change: -1.42,   pct: -1.29, open: 109.98,   high: 110.80,   low: 107.90,    volume: "5.8M",  mktCap: "€45.2B", sparkSeed: 5003,
        news: [
          { id:1, title:"Volkswagen China EV Market Share Slides to 9-Year Low",         source:"Reuters",        time:"5h ago",  summary:"Volkswagen's share of China's passenger vehicle market fell to 12.4% in May, its lowest level since 2015, as domestic EV brands BYD and Li Auto continue to erode the German automaker's dominance.", url:"https://www.reuters.com/business/autos/" },
        ]},
      { symbol: "SIE.DE", shortName: "Siemens",      name: "Siemens AG",                price: 196.84,    change: 2.28,    pct: 1.17,  open: 194.56,   high: 197.40,   low: 194.10,    volume: "2.9M",  mktCap: "€160B",  sparkSeed: 5004,
        news: [
          { id:1, title:"Siemens Energy Grid Deal Worth €3.2B Secured in Saudi Arabia",  source:"Bloomberg",      time:"4h ago",  summary:"Siemens Energy signed a €3.2 billion agreement with Saudi Aramco and the Saudi National Grid to modernise high-voltage transmission infrastructure across the Kingdom's eastern and central regions.", url:"https://www.bloomberg.com/europe" },
        ]},
    ],
  },
  "China": {
    currency: "CNY", currencySymbol: "¥", exchange: "Shanghai / Shenzhen",
    stocks: [
      { symbol: "^SSE",   shortName: "SSE Composite", name: "Shanghai SSE Composite",  price: 3_098.45,  change: 6.18,    pct: 0.20,  open: 3092.27,  high: 3_112.80, low: 3_088.40,  volume: "—",     mktCap: "—",     sparkSeed: 6001,
        news: [
          { id:1, title:"PBOC Injects ¥800B Liquidity; CSI 300 Climbs 0.4%",           source:"Caixin",          time:"3h ago",  summary:"The People's Bank of China conducted a ¥800 billion medium-term lending facility operation, more than offsetting maturities and easing year-end funding pressures for banks.", url:"https://news.google.com/search?q=PBOC+Shanghai+stocks" },
          { id:2, title:"China Stimulus: State Council Approves Consumption Voucher Programme", source:"Reuters",  time:"8h ago",  summary:"China's State Council approved a nationwide consumption voucher programme worth ¥300 billion, targeting electronics, household appliances and electric vehicles, aiming to revive sluggish domestic demand.", url:"https://www.reuters.com/world/china/" },
        ]},
      { symbol: "BABA",   shortName: "Alibaba",       name: "Alibaba Group Holding",   price: 82.14,     change: -0.74,   pct: -0.89, open: 82.88,    high: 83.60,    low: 81.40,     volume: "14.8M", mktCap: "$202B",  sparkSeed: 6002,
        news: [
          { id:1, title:"Alibaba Cloud Revenue Returns to Double-Digit Growth in Q4",   source:"FT",              time:"2h ago",  summary:"Alibaba Cloud posted 12% revenue growth in Q4 FY2025, its fastest expansion in six quarters, driven by enterprise AI model-hosting demand and a rebound in financial services customers.", url:"https://www.ft.com/companies/alibaba" },
        ]},
      { symbol: "TCEHY",  shortName: "Tencent",       name: "Tencent Holdings",        price: 48.36,     change: 0.62,    pct: 1.30,  open: 47.74,    high: 48.72,    low: 47.58,     volume: "8.9M",  mktCap: "$441B",  sparkSeed: 6003,
        news: [
          { id:1, title:"Tencent Hunyuan AI Model Tops Global Benchmark Leaderboard",   source:"Reuters",         time:"1h ago",  summary:"Tencent's Hunyuan-Turbo model claimed the top position on the MMLU-Pro benchmark, overtaking competing models from Meta and Google DeepMind, in a significant credibility boost for China's AI sector.", url:"https://www.reuters.com/technology/" },
        ]},
      { symbol: "BIDU",   shortName: "Baidu",         name: "Baidu Inc.",              price: 91.42,     change: -1.84,   pct: -1.97, open: 93.26,    high: 93.80,    low: 90.80,     volume: "6.4M",  mktCap: "$32.1B", sparkSeed: 6004,
        news: [
          { id:1, title:"Baidu Ernie 5 Launch Draws 40M Sign-Ups in First 48 Hours",   source:"Nikkei Asia",     time:"6h ago",  summary:"Baidu's next-generation Ernie 5 large language model attracted 40 million sign-ups in its first 48 hours following public release, driven by substantially improved reasoning performance.", url:"https://asia.nikkei.com/Business/China-tech" },
        ]},
    ],
  },
};

const COUNTRY_LIST = Object.keys(MARKETS);

// ── Formatter ─────────────────────────────────────────────────────────────────
const fmt = (n: number, dec = 2) => n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });

// ── Component ─────────────────────────────────────────────────────────────────
type Props = {
  initialCountry?: string;
  initialSymbol?: string;
};

export function StocksTab({ initialCountry, initialSymbol }: Props) {
  const [country, setCountry] = useState(initialCountry ?? "United States");
  const [search, setSearch]   = useState("");
  const [selSymbol, setSelSymbol] = useState<string>("");
  const prevCountryRef = useRef(country);

  const market = MARKETS[country];
  const filtered = market.stocks.filter(s =>
    !search || s.shortName.toLowerCase().includes(search.toLowerCase()) || s.name.toLowerCase().includes(search.toLowerCase())
  );

  // Update selection when country or initialSymbol changes
  useEffect(() => {
    const changed = prevCountryRef.current !== country;
    prevCountryRef.current = country;
    if (initialSymbol && !changed) {
      const found = market.stocks.find(s => s.symbol === initialSymbol);
      if (found) { setSelSymbol(found.symbol); return; }
    }
    setSelSymbol(market.stocks[0]?.symbol ?? "");
  }, [country, initialSymbol, market.stocks]);

  const selected = market.stocks.find(s => s.symbol === selSymbol) ?? market.stocks[0];
  const pos = (selected?.change ?? 0) >= 0;

  const today = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long" });

  return (
    <div className="size-full flex bg-background overflow-hidden" style={{ fontFamily: "'Poppins', sans-serif" }}>

      {/* ── Left panel ──────────────────────────────────────────────────────── */}
      <div className="w-60 shrink-0 flex flex-col border-r border-zinc-800/50 overflow-hidden">
        {/* Search */}
        <div className="px-3 pt-4 pb-3 shrink-0">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800/60">
            <Search size={12} className="text-zinc-500 shrink-0" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search stocks…"
              className="flex-1 bg-transparent text-zinc-300 placeholder-zinc-600 focus:outline-none"
              style={{ fontSize: "0.72rem" }}
            />
          </div>
        </div>

        {/* Exchange label */}
        <div className="px-4 pb-2 shrink-0">
          <span className="text-zinc-600" style={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}>{market.exchange}</span>
        </div>

        {/* Stock list */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          {filtered.map(stock => {
            const up = stock.change >= 0;
            const active = stock.symbol === (selected?.symbol ?? "");
            return (
              <button
                key={stock.symbol}
                onClick={() => setSelSymbol(stock.symbol)}
                style={{ border: "none", background: "transparent", width: "100%", textAlign: "left" }}
                className={`px-4 py-3 transition-colors duration-100 border-b border-zinc-800/30 ${active ? "bg-zinc-800/60" : "hover:bg-zinc-800/25"}`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className={`text-xs truncate max-w-[110px] ${active ? "text-zinc-100" : "text-zinc-300"}`} style={{ fontWeight: 500 }}>
                    {stock.shortName}
                  </span>
                  <span className="text-zinc-200 tabular-nums" style={{ fontSize: "0.75rem", fontWeight: 400 }}>
                    {fmt(stock.price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600 truncate max-w-[90px]" style={{ fontSize: "0.62rem" }}>
                    {stock.name.split(" ").slice(0, 3).join(" ")}
                  </span>
                  <div className="flex items-center gap-2">
                    <span style={{ fontSize: "0.62rem", color: up ? "#22c55e" : "#ef4444" }}>
                      {up ? "+" : ""}{fmt(stock.change)}
                    </span>
                    <SparkLine seed={stock.sparkSeed} positive={up} w={40} h={18} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Right panel ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 shrink-0">
          <div className="flex items-baseline gap-2">
            <span className="text-zinc-100" style={{ fontSize: "1.1rem", fontWeight: 300 }}>Stocks</span>
            <span className="text-zinc-500" style={{ fontSize: "0.72rem" }}>{today}</span>
          </div>
          <Select value={country} onValueChange={v => { setCountry(v); setSearch(""); }}>
            <SelectTrigger className="w-44 h-7 bg-zinc-800/50 border-zinc-700/40 text-zinc-300 hover:bg-zinc-800 transition-colors" style={{ fontSize: "0.7rem", fontFamily: "'Poppins', sans-serif" }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 z-50" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {COUNTRY_LIST.map(c => (
                <SelectItem key={c} value={c} className="text-zinc-300 focus:bg-zinc-800 focus:text-zinc-100" style={{ fontSize: "0.7rem" }}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="h-px bg-zinc-800/50 mx-6 shrink-0" />

        {/* Selected stock hero */}
        {selected && (
          <div className="px-6 py-5 shrink-0">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-zinc-400" style={{ fontSize: "0.7rem", fontWeight: 500 }}>{selected.symbol}</span>
                  <span className="text-zinc-600" style={{ fontSize: "0.7rem" }}>{selected.name}</span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-zinc-100 tabular-nums" style={{ fontSize: "2rem", fontWeight: 300, letterSpacing: "-0.02em" }}>
                    {market.currencySymbol}{fmt(selected.price)}
                  </span>
                  <div className="flex items-center gap-1">
                    {pos ? <TrendingUp size={14} style={{ color: "#22c55e" }} /> : <TrendingDown size={14} style={{ color: "#ef4444" }} />}
                    <span style={{ fontSize: "0.85rem", color: pos ? "#22c55e" : "#ef4444", fontWeight: 500 }}>
                      {pos ? "+" : ""}{fmt(selected.change)} ({pos ? "+" : ""}{fmt(selected.pct)}%)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-zinc-600" style={{ fontSize: "0.62rem" }}>At Close</span>
                  <span className="text-zinc-700" style={{ fontSize: "0.62rem" }}>O: {fmt(selected.open)}</span>
                  <span className="text-zinc-700" style={{ fontSize: "0.62rem" }}>H: {fmt(selected.high)}</span>
                  <span className="text-zinc-700" style={{ fontSize: "0.62rem" }}>L: {fmt(selected.low)}</span>
                  <span className="text-zinc-700" style={{ fontSize: "0.62rem" }}>Vol: {selected.volume}</span>
                </div>
              </div>
              {/* Large sparkline */}
              <SparkLine seed={selected.sparkSeed} positive={pos} w={120} h={48} />
            </div>
          </div>
        )}

        <div className="h-px bg-zinc-800/40 mx-6 shrink-0" />

        {/* News feed */}
        <div className="flex-1 overflow-y-auto px-6 py-4" style={{ scrollbarWidth: "none" }}>
          {selected && (
            <>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-zinc-500" style={{ fontSize: "0.6rem", letterSpacing: "0.12em" }}>RELATED NEWS</span>
                <span className="text-zinc-700" style={{ fontSize: "0.6rem" }}>· Yahoo Finance</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {selected.news.map(article => (
                  <a
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-lg p-3.5 transition-colors hover:bg-zinc-800/40"
                    style={{ background: "rgba(39,39,42,0.45)", border: "1px solid rgba(63,63,70,0.4)", textDecoration: "none" }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-zinc-500" style={{ fontSize: "0.58rem", letterSpacing: "0.08em" }}>{article.source}</span>
                      <span className="text-zinc-700" style={{ fontSize: "0.58rem" }}>{article.time}</span>
                    </div>
                    <p className="text-zinc-200 leading-snug mb-2 group-hover:text-zinc-100 transition-colors" style={{ fontSize: "0.75rem", fontWeight: 400 }}>
                      {article.title}
                    </p>
                    <p className="text-zinc-600 leading-relaxed line-clamp-3" style={{ fontSize: "0.67rem" }}>
                      {article.summary}
                    </p>
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
