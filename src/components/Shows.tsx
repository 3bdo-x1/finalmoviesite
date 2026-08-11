import { useCallback, useEffect, useState } from "react";
import {
  Episode,
  Genre,
  Show,
  discoverShows,
  getSeason,
  getShow,
  getShowGenres,
  img,
  searchShows,
} from "../lib/tmdb";
import ShowPlayer from "./ShowPlayer";

export default function Shows({ query }: { query: string }) {
  const [shows, setShows] = useState<Show[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genre, setGenre] = useState<number | null>(null);
  const [sort, setSort] = useState("popularity.desc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Show | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [season, setSeason] = useState(1);

  useEffect(() => {
    getShowGenres()
      .then(setGenres)
      .catch(() => {});
  }, []);

  const load = useCallback(
    async (p: number, reset: boolean) => {
      setLoading(true);
      try {
        const res = query.trim()
          ? await searchShows(query.trim(), p)
          : await discoverShows({ page: p, genre, sort });
        setShows((prev) => {
          const next = reset ? res.results : [...prev, ...res.results];
          const seen = new Set<number>();
          return next.filter((s) => (seen.has(s.id) ? false : seen.add(s.id)));
        });
      } finally {
        setLoading(false);
      }
    },
    [genre, sort, query]
  );

  useEffect(() => {
    setPage(1);
    load(1, true);
  }, [load]);

  const open = async (s: Show) => {
    const full = await getShow(s.id).catch(() => s);
    setActive(full);
    const first =
      full.seasons?.find((x) => x.season_number > 0)?.season_number ?? 1;
    setSeason(first);
    const eps = await getSeason(s.id, first).catch(() => ({ episodes: [] }));
    setEpisodes(eps.episodes || []);
  };

  const changeSeason = async (n: number) => {
    if (!active) return;
    setSeason(n);
    setEpisodes([]);
    const eps = await getSeason(active.id, n).catch(() => ({ episodes: [] }));
    setEpisodes(eps.episodes || []);
  };

  return (
    <div className="px-4 pb-20 pt-28 md:px-10">
      <h1 className="mb-1 font-display text-4xl tracking-[0.15em] text-white md:text-5xl">
        {query.trim() ? `Shows: “${query}”` : "TV SHOWS & SERIES"}
      </h1>
      <p className="mb-6 text-sm text-zinc-500">
        Every season, every episode — streaming in HD.
      </p>

      {!query.trim() && (
        <>
          <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
            <button
              onClick={() => setGenre(null)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                genre === null
                  ? "bg-rose-600 text-white"
                  : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/15"
              }`}
            >
              All
            </button>
            {genres.map((g) => (
              <button
                key={g.id}
                onClick={() => setGenre(g.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                  genre === g.id
                    ? "bg-rose-600 text-white"
                    : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/15"
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="mb-6 rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-rose-500"
          >
            <option value="popularity.desc">Sort: Popular</option>
            <option value="vote_average.desc">Sort: Top Rated</option>
            <option value="first_air_date.desc">Sort: Newest</option>
          </select>
        </>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 md:gap-4">
        {shows.map((s, i) => (
          <button
            key={s.id}
            onClick={() => open(s)}
            style={{ animationDelay: `${Math.min((i % 14) * 35, 450)}ms` }}
            className="group animate-fade-up text-left"
          >
            <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#14141c] ring-1 ring-white/5 transition group-hover:ring-rose-500/60 group-hover:shadow-[0_18px_50px_-12px_rgba(225,29,72,0.55)]">
              <img
                src={img(s.poster_path, "w500")}
                alt={s.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-75" />
              <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-amber-400">
                ★ {s.vote_average?.toFixed(1)}
              </span>
              <div className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-600/95">
                  <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 fill-white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="line-clamp-2 text-sm font-semibold leading-tight text-white">
                  {s.name}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                  {s.first_air_date?.slice(0, 4)}
                </p>
              </div>
            </div>
          </button>
        ))}
        {loading && Array.from({ length: 14 }).map((_, i) => <div key={i} className="skeleton aspect-[2/3] rounded-xl" />)}
      </div>

      {!loading && (
        <div className="mt-10 text-center">
          <button
            onClick={() => {
              const n = page + 1;
              setPage(n);
              load(n, false);
            }}
            className="rounded-full border border-rose-500/50 bg-rose-600/10 px-8 py-3 text-sm font-bold uppercase tracking-[0.2em] text-rose-300 transition hover:bg-rose-600 hover:text-white"
          >
            Load More Shows
          </button>
        </div>
      )}

      {active && (
        <ShowPlayer
          show={active}
          season={season}
          episodes={episodes}
          onSeason={changeSeason}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
