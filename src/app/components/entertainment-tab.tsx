import { useState, useEffect, useRef } from "react";
import { Search, Radio } from "lucide-react";

type Item = {
  id: number; category: string; title: string; description: string;
  source: string; time: string; url: string; img: string;
};

const CAT_COLOR: Record<string, string> = {
  Hollywood: "#a78bfa", Bollywood: "#f97316", Anime: "#38bdf8",
  "K-Pop": "#f472b6", Music: "#4ade80", Gaming: "#facc15",
  Streaming: "#fb923c", UK: "#94a3b8",
};

const CATEGORIES = ["All", "Hollywood", "Bollywood", "Anime", "K-Pop", "Music", "Gaming", "Streaming", "UK"];

const NEWS: Item[] = [
  { id:101, category:"Hollywood", title:"Avatar 3: 'Fire and Ash' — Official Release Date Locked for December 2025", description:"James Cameron confirms Avatar 3 will arrive in theatres this December, introducing the Ash People tribe in a volcanic biome.", source:"Variety", time:"30m ago", url:"https://variety.com/t/avatar/", img: "https://images.unsplash.com/photo-1589053739346-ed32227546a4?w=400&q=80" },
  { id:102, category:"Hollywood", title:"Mission: Impossible 8 First Trailer Draws 140M Views in 24 Hours", description:"Tom Cruise's final MI chapter exploded online with a jaw-dropping trailer featuring a practical underwater sequence.", source:"Deadline", time:"1h ago", url:"https://deadline.com/tag/mission-impossible/", img: "https://images.unsplash.com/photo-1580741569354-08feedd159f9?w=400&q=80" },
  { id:103, category:"Hollywood", title:"Avengers: Secret Wars — Marvel Confirms Full Cast Including X-Men", description:"Marvel revealed the ensemble lineup for Secret Wars, bringing mutants and the Fantastic Four into the MCU's Multiverse Saga finale.", source:"Hollywood Reporter", time:"2h ago", url:"https://www.hollywoodreporter.com/t/marvel/", img: "https://images.unsplash.com/photo-1626278664285-f796b9ee7806?w=400&q=80" },
  { id:104, category:"Hollywood", title:"The Batman Part II Gets Surprise Teaser During DC Fan Event", description:"Matt Reeves unveiled a moody 90-second teaser confirming Robert Pattinson's return alongside a brand-new mystery villain.", source:"Variety", time:"3h ago", url:"https://variety.com/t/the-batman/", img: "https://images.unsplash.com/photo-1749928392401-ea3c2c37ecd3?w=400&q=80" },
  { id:105, category:"Hollywood", title:"Jurassic World Rebirth: First Look at New Dino Designs Released", description:"Universal Pictures dropped concept art revealing never-before-seen dinosaur species that took three years to develop.", source:"IGN", time:"5h ago", url:"https://www.ign.com/movies/", img: "https://images.unsplash.com/photo-1600069620961-8bee77c2e28a?w=400&q=80" },
  { id:106, category:"Hollywood", title:"Christopher Nolan's Next Film Begins Shooting in Iceland This Autumn", description:"Following Oppenheimer's historic awards sweep, Nolan begins a $350M sci-fi epic with a cast yet to be officially revealed.", source:"Deadline", time:"7h ago", url:"https://deadline.com/tag/christopher-nolan/", img: "https://images.unsplash.com/photo-1619447093155-3d646f597c91?w=400&q=80" },
  { id:107, category:"Hollywood", title:"Gladiator III in Early Development at Paramount", description:"Ridley Scott is attached to direct, with a script by David Scarpa exploring the political collapse of the Roman Empire.", source:"Hollywood Reporter", time:"9h ago", url:"https://www.hollywoodreporter.com/movies/", img: "https://images.unsplash.com/flagged/photo-1571682927434-70ea1034fd1e?w=400&q=80" },
  { id:108, category:"Hollywood", title:"Superman: Legacy Post-Credits Scene Breaks Down DCU's Future", description:"James Gunn's reboot ends with a post-credits scene establishing the Justice League with two freshly cast DC heroes.", source:"Screen Rant", time:"11h ago", url:"https://screenrant.com/movies/dc/", img: "https://images.unsplash.com/photo-1626278664285-f796b9ee7806?w=400&q=80" },
  { id:201, category:"Bollywood", title:"Jawan 2 Officially Confirmed — Shah Rukh Khan and Atlee Reunite", description:"Red Chillies announced Jawan 2 targeting a Diwali 2026 release with a ₹350 crore budget and SRK in a dual role.", source:"Film Companion", time:"1h ago", url:"https://www.filmcompanion.in/movies/bollywood/", img: "https://images.unsplash.com/photo-1585607344893-43a4bd91169a?w=400&q=80" },
  { id:202, category:"Bollywood", title:"War 2 Trailer Smashes Records: 60M Views in 6 Hours on YouTube", description:"Hrithik Roshan and Jr NTR's first look shattered every Bollywood trailer record, trending #1 globally within minutes.", source:"Pinkvilla", time:"2h ago", url:"https://www.pinkvilla.com/entertainment/bollywood/", img: "https://images.unsplash.com/photo-1580741569354-08feedd159f9?w=400&q=80" },
  { id:203, category:"Bollywood", title:"Brahmastra Part 2: Dev — VFX Work Underway, Three New Astras Revealed", description:"Ayan Mukerji confirmed active VFX production with Ranbir Kapoor's physical transformation underway at Redchillies.", source:"Bollywood Hungama", time:"4h ago", url:"https://www.bollywoodhungama.com/news/", img: "https://images.unsplash.com/photo-1585607344893-43a4bd91169a?w=400&q=80" },
  { id:204, category:"Bollywood", title:"Pathaan 2: Plot Details Leaked — Mission Returns to Eastern Europe", description:"Insider sources reveal a sleeper-agent conspiracy shooting across Prague, Budapest and Morocco.", source:"Pinkvilla", time:"6h ago", url:"https://www.pinkvilla.com/entertainment/bollywood/", img: "https://images.unsplash.com/photo-1600069620961-8bee77c2e28a?w=400&q=80" },
  { id:205, category:"Bollywood", title:"Don 3 Teaser Out — Ranveer Singh Introduces Himself to the World", description:"Farhan Akhtar released a stylised teaser for Don 3 featuring Ranveer Singh in an iconic all-white suit.", source:"Film Companion", time:"8h ago", url:"https://www.filmcompanion.in/movies/bollywood/", img: "https://images.unsplash.com/photo-1708185475257-012691301e50?w=400&q=80" },
  { id:206, category:"Bollywood", title:"Stree 3 Set Visit: Shraddha and Rajkummar Spotted on Location", description:"Photos from the Chanderi shoot surfaced online, hinting at a supernatural twist far bigger than either previous instalment.", source:"Bollywood Hungama", time:"10h ago", url:"https://www.bollywoodhungama.com/news/", img: "https://images.unsplash.com/photo-1749928392401-ea3c2c37ecd3?w=400&q=80" },
  { id:301, category:"Anime", title:"One Piece Live Action Season 2 Wraps Filming — New Cast Confirmed", description:"Netflix confirmed Season 2 completed principal photography with new cast members for Nami's origin arc and the Drum Kingdom.", source:"Anime News Network", time:"45m ago", url:"https://www.animenewsnetwork.com/news/", img: "https://images.unsplash.com/photo-1560972550-aba3456b5564?w=400&q=80" },
  { id:302, category:"Anime", title:"Demon Slayer: Infinity Castle Arc — Runtime Revealed at 2h 45m", description:"Ufotable's Infinity Castle movie runs 165 minutes — the longest theatrical anime film of 2025, with all nine Hashira.", source:"Crunchyroll", time:"2h ago", url:"https://www.crunchyroll.com/news", img: "https://images.unsplash.com/photo-1713766056305-d33bb4d71e1f?w=400&q=80" },
  { id:303, category:"Anime", title:"Jujutsu Kaisen Final Arc: Manga Ending Chapter Announced for August", description:"Shonen Jump confirmed JJK concludes in August with Chapter 272. The anime adaptation resumes in 2026.", source:"Anime News Network", time:"3h ago", url:"https://www.animenewsnetwork.com/news/", img: "https://images.unsplash.com/photo-1560972550-aba3456b5564?w=400&q=80" },
  { id:304, category:"Anime", title:"Naruto: 'Next Generation of Legends' New Series Announced for 2026", description:"Shueisha revealed an all-new Naruto series following a teenage Boruto, airing Spring 2026 on TV Tokyo.", source:"Siliconera", time:"5h ago", url:"https://www.siliconera.com/anime/", img: "https://images.unsplash.com/photo-1703112414720-14abfe780fc5?w=400&q=80" },
  { id:305, category:"Anime", title:"Chainsaw Man Season 2 Trailer: The Justice Devil Arc Goes Brutal", description:"MAPPA dropped a two-minute trailer for Season 2 adapting the Justice and Falling Devil arcs with a cinematic visual direction.", source:"Crunchyroll", time:"6h ago", url:"https://www.crunchyroll.com/news", img: "https://images.unsplash.com/photo-1580741569354-08feedd159f9?w=400&q=80" },
  { id:306, category:"Anime", title:"Studio Ghibli's New Film 'Suzuki' Gets First Theatrical Trailer", description:"Goro Miyazaki's new feature depicts a young mechanic in 1960s Japan amid vast grasslands and sky.", source:"Anime News Network", time:"8h ago", url:"https://www.animenewsnetwork.com/news/", img: "https://images.unsplash.com/photo-1560972550-aba3456b5564?w=400&q=80" },
  { id:401, category:"K-Pop", title:"BTS Full Group Comeback Confirmed: Album 'MUSTER' Drops July 2025", description:"HYBE announced BTS return as a full group with their seventh studio album MUSTER alongside a world tour.", source:"Soompi", time:"20m ago", url:"https://www.soompi.com/", img: "https://images.unsplash.com/photo-1501612780327-45045538702b?w=400&q=80" },
  { id:402, category:"K-Pop", title:"BLACKPINK 2025 World Tour: 60-City Run Announced", description:"YG Entertainment confirmed BLACKPINK's 2025–26 world tour across six continents with a new album launching ahead.", source:"Koreaboo", time:"1h ago", url:"https://www.koreaboo.com/", img: "https://images.unsplash.com/photo-1501612780327-45045538702b?w=400&q=80" },
  { id:403, category:"K-Pop", title:"NewJeans Wins MAMA Artist of the Year — Emotional Acceptance Speech", description:"NewJeans claimed the top MAMA award for the second consecutive year with an emotional global message to fans.", source:"Soompi", time:"3h ago", url:"https://www.soompi.com/", img: "https://images.unsplash.com/photo-1501612780327-45045538702b?w=400&q=80" },
  { id:404, category:"K-Pop", title:"aespa 'Whiplash' MV Hits 100M Views in 48 Hours, Breaks Group Record", description:"aespa's comeback Whiplash crossed 100M YouTube views in 48 hours, driven by a viral choreography clip on TikTok.", source:"Koreaboo", time:"5h ago", url:"https://www.koreaboo.com/", img: "https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?w=400&q=80" },
  { id:405, category:"K-Pop", title:"Stray Kids Dominates Billboard: Third Consecutive No.1 US Album", description:"Stray Kids claimed their third consecutive Billboard 200 number-one with HOP, a first for any K-pop group.", source:"Soompi", time:"7h ago", url:"https://www.soompi.com/", img: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&q=80" },
  { id:501, category:"Music", title:"Taylor Swift Announces 'The Eras Tour: Final Chapter' — 40 New Dates", description:"Swift confirmed the final Eras Tour leg adding 40 stadium dates across Asia and South America. Concert film extended cut on Disney+ in September.", source:"Billboard", time:"1h ago", url:"https://www.billboard.com/music/", img: "https://images.unsplash.com/photo-1692796226663-dd49d738f43c?w=400&q=80" },
  { id:502, category:"Music", title:"Billie Eilish 'HIT ME HARD AND SOFT' Wins Grammy Album of the Year", description:"Billie Eilish claimed her third Grammy for Album of the Year, becoming the first artist to win it three times before age 25.", source:"Rolling Stone", time:"3h ago", url:"https://www.rollingstone.com/music/", img: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&q=80" },
  { id:503, category:"Music", title:"Beyoncé's Renaissance Act III: 'COWBOY CARTER PART II' Teased", description:"Beyoncé teased the follow-up with a 17-second audio clip and an image of a black horse silhouetted against a Texas sunset.", source:"Pitchfork", time:"4h ago", url:"https://pitchfork.com/", img: "https://images.unsplash.com/photo-1760254168998-c9236ff8f3a9?w=400&q=80" },
  { id:504, category:"Music", title:"Kendrick Lamar Set to Headline Glastonbury 2025", description:"Kendrick will headline Glastonbury for the second time following his historic Super Bowl halftime show. SZA and Charli xcx also confirmed.", source:"NME", time:"6h ago", url:"https://www.nme.com/music/", img: "https://images.unsplash.com/photo-1692796226663-dd49d738f43c?w=400&q=80" },
  { id:505, category:"Music", title:"Ed Sheeran's Mathematics Tour Becomes Highest-Grossing UK Tour Ever", description:"The Mathematics Tour wrapped its UK leg with £142 million grossed across 38 stadium dates, surpassing Robbie Williams' 2006 record.", source:"BBC Music", time:"9h ago", url:"https://www.bbc.com/music", img: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&q=80" },
  { id:601, category:"Gaming", title:"GTA 6 Launch Trailer 2: Vice City at Night in Breathtaking 4K", description:"Rockstar confirmed Fall 2025. Footage showcases dual protagonists Lucia and Jason in a fully dynamic day-night Vice City.", source:"IGN", time:"15m ago", url:"https://www.ign.com/games/gta-6", img: "https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?w=400&q=80" },
  { id:602, category:"Gaming", title:"Nintendo Switch 2: Full 80-Title Launch Library Revealed", description:"Switch 2 launches with 80 titles including a new 3D Mario, Metroid Prime 4 and a Zelda remake. $449 with 1080p OLED and 4K dock.", source:"Gamespot", time:"2h ago", url:"https://www.gamespot.com/", img: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&q=80" },
  { id:603, category:"Gaming", title:"Elden Ring: Nightreign Standalone — Eight New Classes Revealed", description:"FromSoftware revealed eight unique nightfarers for the rogue-like co-op spin-off with distinct skill trees rooted in the Lands Between.", source:"IGN", time:"4h ago", url:"https://www.ign.com/games/", img: "https://images.unsplash.com/photo-1560689939-c5f3623eaf1d?w=400&q=80" },
  { id:604, category:"Gaming", title:"PlayStation 6 Dev Kits Shipped; 2027 Launch Window Confirmed", description:"Sony confirmed PS6 for a 2027 global launch. Hardware reportedly delivers 20 teraflops of GPU performance.", source:"VGC", time:"5h ago", url:"https://www.videogameschronicle.com/", img: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&q=80" },
  { id:605, category:"Gaming", title:"Xbox Game Pass Hits 50M Subscribers; Three New Bethesda IPs Announced", description:"Microsoft revealed Game Pass crossed 50 million subscribers alongside three new Bethesda-published game announcements.", source:"Gamespot", time:"8h ago", url:"https://www.gamespot.com/xbox/", img: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&q=80" },
  { id:701, category:"Streaming", title:"Stranger Things Season 5 Finale Breaks Netflix Record with 85M Views", description:"The series finale drew 85 million household views in its opening weekend — the largest in Netflix history for any returning series.", source:"Variety", time:"2h ago", url:"https://variety.com/t/stranger-things/", img: "https://images.unsplash.com/photo-1761900850159-0d58ccf171f8?w=400&q=80" },
  { id:702, category:"Streaming", title:"The Last of Us Season 3 Begins Filming in Calgary", description:"HBO confirmed Season 3 is in production adapting original material beyond the games, expanding Ellie's story.", source:"Deadline", time:"3h ago", url:"https://deadline.com/tag/the-last-of-us/", img: "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400&q=80" },
  { id:703, category:"Streaming", title:"House of the Dragon Season 3: New Targaryens Teased in BTS Photos", description:"HBO released behind-the-scenes images from Croatia and Malta, hinting at several new dragonriders joining the cast.", source:"Hollywood Reporter", time:"5h ago", url:"https://www.hollywoodreporter.com/t/house-of-the-dragon/", img: "https://images.unsplash.com/photo-1560689939-c5f3623eaf1d?w=400&q=80" },
  { id:704, category:"Streaming", title:"Netflix Announces 12-Part Anime Lineup for 2025", description:"Netflix unveiled 12 original and exclusive anime series for H2 2025 including a Cyberpunk series and a Berserk reboot.", source:"Anime News Network", time:"6h ago", url:"https://www.animenewsnetwork.com/news/", img: "https://images.unsplash.com/photo-1560972550-aba3456b5564?w=400&q=80" },
  { id:705, category:"Streaming", title:"Andor Season 2 Scores 98% on Rotten Tomatoes", description:"Critics hailed Andor Season 2 as a landmark piece of Star Wars television, sparking debate over whether it surpasses the original trilogy.", source:"Variety", time:"8h ago", url:"https://variety.com/t/andor/", img: "https://images.unsplash.com/photo-1749928392401-ea3c2c37ecd3?w=400&q=80" },
  { id:801, category:"UK", title:"Doctor Who Christmas Special 2025: Ncuti Gatwa Faces 'The Final Doctor'", description:"The BBC unveiled plot details for the 2025 Christmas Special, featuring a confrontation with a figure claiming to be the last Time Lord.", source:"Digital Spy", time:"1h ago", url:"https://www.digitalspy.com/tv/", img: "https://images.unsplash.com/photo-1775665422737-5c1bb9b3ba82?w=400&q=80" },
  { id:802, category:"UK", title:"Peaky Blinders Movie: Steven Knight Confirms 2026 Release", description:"Cillian Murphy returns as Tommy Shelby in what Knight describes as 'an entirely cinematic chapter', releasing late 2026.", source:"Guardian Culture", time:"3h ago", url:"https://www.theguardian.com/culture", img: "https://images.unsplash.com/photo-1708185475257-012691301e50?w=400&q=80" },
  { id:803, category:"UK", title:"The Crown Series 7: Filming Begins on Diana Inquest Storyline", description:"Netflix began production on the final Crown series, with a new Diana actress cast for flashback sequences exploring 1997 Paris events.", source:"Digital Spy", time:"5h ago", url:"https://www.digitalspy.com/tv/", img: "https://images.unsplash.com/photo-1619447093155-3d646f597c91?w=400&q=80" },
  { id:804, category:"UK", title:"Succession Spiritual Successor 'Inheritance' Gets HBO Greenlight", description:"Jesse Armstrong confirmed Inheritance, set in a media dynasty spanning three continents, greenlit by HBO with a 2026 production start.", source:"BBC Culture", time:"7h ago", url:"https://www.bbc.com/culture", img: "https://images.unsplash.com/photo-1619447093155-3d646f597c91?w=400&q=80" },
];

export function EntertainmentTab() {
  const [category, setCategory] = useState("All");
  const [search,   setSearch]   = useState("");
  const catBarRef = useRef<HTMLDivElement>(null);

  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick(n => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const items = NEWS.filter(item => {
    const matchCat = category === "All" || item.category === category;
    const q = search.toLowerCase();
    return matchCat && (!q || item.title.toLowerCase().includes(q) || item.source.toLowerCase().includes(q));
  });

  return (
    <div className="size-full flex flex-col bg-background overflow-hidden" style={{ fontFamily: "'Poppins', sans-serif" }}>

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0 gap-4">
        <div className="flex items-center gap-2">
          <Radio size={10} className="text-red-500" />
          <span className="text-red-400" style={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}>LIVE</span>
          <span className="text-zinc-100" style={{ fontSize: "1rem", fontWeight: 300 }}>Entertainment</span>
          <span className="text-zinc-600" style={{ fontSize: "0.68rem" }}>
            {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}
          </span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800/60 w-48">
          <Search size={11} className="text-zinc-500 shrink-0" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search…"
            className="flex-1 bg-transparent text-zinc-300 placeholder-zinc-600 focus:outline-none"
            style={{ fontSize: "0.72rem" }}
          />
        </div>
      </div>

      {/* Category pills */}
      <div ref={catBarRef} className="flex items-center gap-1.5 px-5 pb-3 shrink-0 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{ border: "none", background: category === cat ? "rgba(161,161,170,0.18)" : "transparent", fontFamily: "'Poppins', sans-serif", flexShrink: 0 }}
            className={`px-3 py-1 rounded-full transition-all duration-150 ${category === cat ? "text-zinc-100" : "text-zinc-600 hover:text-zinc-400"}`}
          >
            <span style={{ fontSize: "0.63rem", fontWeight: category === cat ? 500 : 400 }}>{cat}</span>
          </button>
        ))}
      </div>

      <div className="h-px bg-zinc-800/50 mx-5 shrink-0" />

      {/* Feed — 2-column grid, cards fill full width */}
      <div className="flex-1 overflow-y-auto px-5 py-4" style={{ scrollbarWidth: "none" }}>
        {items.length === 0 && (
          <div className="flex items-center justify-center h-32 text-zinc-700" style={{ fontSize: "0.72rem" }}>No results</div>
        )}
        <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
          {items.map(item => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex rounded-xl overflow-hidden transition-colors duration-150 hover:bg-zinc-800/50"
              style={{
                background: "rgba(39,39,42,0.5)",
                border: "1px solid rgba(63,63,70,0.32)",
                textDecoration: "none",
                aspectRatio: "16 / 9",
              }}
            >
              {/* Square thumbnail — height matches card, aspect-ratio 1:1 sets width */}
              <div className="shrink-0 overflow-hidden" style={{ aspectRatio: "1 / 1", height: "100%" }}>
                <img
                  src={item.img}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{ filter: "brightness(0.72) saturate(0.65)" }}
                />
              </div>

              {/* Text */}
              <div className="flex flex-col justify-between flex-1 px-3 py-2.5 min-w-0">
                <div>
                  <span
                    className="inline-block px-1.5 py-0.5 rounded mb-1"
                    style={{
                      fontSize: "0.48rem", letterSpacing: "0.1em", fontWeight: 600,
                      background: (CAT_COLOR[item.category] ?? "#71717a") + "22",
                      color: CAT_COLOR[item.category] ?? "#71717a",
                    }}
                  >
                    {item.category.toUpperCase()}
                  </span>
                  <p className="text-zinc-100 leading-snug line-clamp-2 group-hover:text-white transition-colors" style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                    {item.title}
                  </p>
                  <p className="text-zinc-500 leading-relaxed line-clamp-2 mt-0.5" style={{ fontSize: "0.6rem" }}>
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-zinc-600" style={{ fontSize: "0.55rem" }}>{item.source}</span>
                  <span className="text-zinc-700" style={{ fontSize: "0.55rem" }}>{item.time}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
