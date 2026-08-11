import { useEffect, useState } from "react";
import Intro from "./components/Intro";
import Header, { View } from "./components/Header";
import Hero from "./components/Hero";
import Row from "./components/Row";
import Browse from "./components/Browse";
import Shows from "./components/Shows";
import Sports from "./components/Sports";
import LiveTV from "./components/LiveTV";
import PlayerModal from "./components/PlayerModal";
import MovieCard from "./components/MovieCard";
import { Genre, Movie, discover, getGenres, getList, getTrending } from "./lib/tmdb";

const GENRE_ROWS = [
  { id: 28, title: "Action" },
  { id: 35, title: "Comedy" },
  { id: 27, title: "Horror" },
  { id: 878, title: "Sci-Fi" },
  { id: 16, title: "Animation" },
  { id: 53, title: "Thriller" },
  { id: 10749, title: "Romance" },
  { id: 18, title: "Drama" },
];

const SAVED_KEY = "khaled:list";

export default function App() {
  const [intro, setIntro] = useState(() => !sessionStorage.getItem("khaled:intro"));
  const [view, setView] = useState<View>("home");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Movie | null>(null);

  const [genres, setGenres] = useState<Genre[]>([]);
  const [trending, setTrending] = useState<Movie[]>([]);
  const [popular, setPopular] = useState<Movie[]>([]);
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [byGenre, setByGenre] = useState<Record<number, Movie[]>>({});
  const [loading, setLoading] = useState(true);

  const [saved, setSaved] = useState<Movie[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [g, tr, pop, np, top, up] = await Promise.all([
          getGenres(),
          getTrending("week"),
          getList("popular"),
          getList("now_playing"),
          getList("top_rated"),
          getList("upcoming"),
        ]);
        if (!alive) return;
        setGenres(g);
        setTrending(tr.results);
        setPopular(pop.results);
        setNowPlaying(np.results);
        setTopRated(top.results);
        setUpcoming(up.results);
        setLoading(false);

        const entries = await Promise.all(
          GENRE_ROWS.map(async (gr) => {
            const res = await discover({ genre: gr.id, sort: "popularity.desc" });
            return [gr.id, res.results] as const;
          })
        );
        if (!alive) return;
        setByGenre(Object.fromEntries(entries));
      } catch {
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const isSaved = (id: number) => saved.some((m) => m.id === id);
  const toggleSave = (m: Movie) =>
    setSaved((prev) => (prev.some((x) => x.id === m.id) ? prev.filter((x) => x.id !== m.id) : [m, ...prev]));

  const play = (m: Movie) => setActive(m);

  useEffect(() => {
    document.body.style.overflow = intro ? "hidden" : "";
  }, [intro]);

  useEffect(() => {
    const block = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("dragstart", block);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("dragstart", block);
    };
  }, []);

  return (
    <div className="min-h-screen select-none bg-[#07070a]">
      {intro && (
        <Intro
          onDone={() => {
            sessionStorage.setItem("khaled:intro", "1");
            setIntro(false);
          }}
        />
      )}
      <Header
        view={view}
        setView={setView}
        query={query}
        setQuery={setQuery}
        savedCount={saved.length}
      />

      {view === "home" && (
        <main className="pb-20">
          <Hero movies={trending} onPlay={play} />

          <div className="relative z-10 -mt-24">
            <div className="grid gap-4 px-4 pb-2 pt-6 md:grid-cols-3 md:px-10">
              {[
                {
                  key: "sports" as View,
                  icon: "🏏⚽",
                  title: "Live Sports",
                  desc: "Cricket, football, F1, boxing, NBA — live & free",
                  from: "from-rose-600/25",
                },
                {
                  key: "tv" as View,
                  icon: "📺",
                  title: "Live TV",
                  desc: "Thousands of free channels worldwide",
                  from: "from-sky-600/25",
                },
                {
                  key: "shows" as View,
                  icon: "🍿",
                  title: "TV Shows",
                  desc: "Every series, season & episode in HD",
                  from: "from-amber-500/25",
                },
              ].map((c) => (
                <button
                  key={c.key}
                  onClick={() => {
                    setView(c.key);
                    window.scrollTo({ top: 0 });
                  }}
                  className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${c.from} to-transparent p-5 text-left transition hover:border-rose-500/60 hover:shadow-[0_20px_50px_-18px_rgba(225,29,72,0.6)]`}
                >
                  <span className="text-3xl">{c.icon}</span>
                  <p className="mt-2 font-display text-2xl tracking-[0.14em] text-white">
                    {c.title}
                  </p>
                  <p className="text-xs text-zinc-400">{c.desc}</p>
                  <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" /> Live
                  </span>
                  <span className="mt-3 inline-block text-xs font-bold uppercase tracking-[0.2em] text-rose-400 transition group-hover:translate-x-1">
                    Watch now →
                  </span>
                </button>
              ))}
            </div>

            <Row title="Trending This Week" movies={trending} loading={loading} onPlay={play} />
            <Row title="Now Playing" movies={nowPlaying} loading={loading} onPlay={play} />
            <Row title="Popular Movies" movies={popular} loading={loading} onPlay={play} />
            <Row title="Top Rated of All Time" movies={topRated} loading={loading} onPlay={play} />
            <Row title="Coming Soon" movies={upcoming} loading={loading} onPlay={play} />
            {GENRE_ROWS.map((g) => (
              <Row
                key={g.id}
                title={g.title}
                movies={byGenre[g.id] || []}
                loading={!byGenre[g.id]}
                onPlay={play}
              />
            ))}
          </div>

          <div className="mt-10 px-4 text-center md:px-10">
            <button
              onClick={() => {
                setView("browse");
                window.scrollTo({ top: 0 });
              }}
              className="rounded-full border border-rose-500/50 bg-rose-600/10 px-8 py-3 text-sm font-bold uppercase tracking-[0.2em] text-rose-300 transition hover:bg-rose-600 hover:text-white"
            >
              Load All Movies →
            </button>
          </div>
        </main>
      )}

      {view === "browse" && <Browse genres={genres} query={query} onPlay={play} />}
      {view === "shows" && <Shows query={query} />}
      {view === "sports" && <Sports />}
      {view === "tv" && <LiveTV query={query} />}

      {view === "list" && (
        <div className="px-4 pb-20 pt-28 md:px-10">
          <h1 className="mb-6 font-display text-4xl tracking-[0.15em] text-white md:text-5xl">
            My List
          </h1>
          {saved.length === 0 ? (
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-16 text-center">
              <p className="text-zinc-400">Your list is empty.</p>
              <button
                onClick={() => setView("browse")}
                className="mt-4 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-bold uppercase tracking-widest text-white hover:bg-rose-500"
              >
                Browse Movies
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 md:gap-4">
              {saved.map((m, i) => (
                <MovieCard key={m.id} movie={m} onPlay={play} index={i} />
              ))}
            </div>
          )}
        </div>
      )}

      <footer className="overflow-hidden border-t border-white/5 bg-[#050508] px-4 py-14 text-center md:px-10">
        <div className="name-3d-float inline-block">
          <p className="name-3d font-display text-4xl tracking-[0.3em] md:text-6xl">
            AHMAD KHALED
          </p>
        </div>
        <p className="mt-3 text-[10px] uppercase tracking-[0.5em] text-rose-500/80">
          Founder &amp; Creator
        </p>
        <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-zinc-500">
          Unlimited movies, anytime. Metadata provided by TMDB. Streams are provided by third-party
          embed providers — if a title does not start, switch to another server inside the player.
        </p>
        <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-zinc-700">
          © {new Date().getFullYear()} Khaled Cinema
        </p>
      </footer>

      {active && (
        <PlayerModal
          movie={active}
          onClose={() => setActive(null)}
          onSelect={(m) => setActive(m)}
          isSaved={isSaved}
          toggleSave={toggleSave}
        />
      )}
    </div>
  );
}
