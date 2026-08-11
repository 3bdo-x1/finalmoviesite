import { useCallback, useEffect, useRef, useState } from "react";
import { Genre, Movie, discover, searchMovies } from "../lib/tmdb";
import MovieCard, { CardSkeleton } from "./MovieCard";

interface Props {
  genres: Genre[];
  query: string;
  onPlay: (m: Movie) => void;
}

const SORTS = [
  { label: "Popular", value: "popularity.desc" },
  { label: "Top Rated", value: "vote_average.desc" },
  { label: "Newest", value: "primary_release_date.desc" },
  { label: "Most Voted", value: "vote_count.desc" },
  { label: "Revenue", value: "revenue.desc" },
];

const YEARS = ["", ...Array.from({ length: 40 }, (_, i) => String(2026 - i))];

export default function Browse({ genres, query, onPlay }: Props) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [genre, setGenre] = useState<number | null>(null);
  const [sort, setSort] = useState(SORTS[0].value);
  const [year, setYear] = useState("");
  const sentinel = useRef<HTMLDivElement>(null);

  const load = useCallback(
    async (p: number, reset: boolean) => {
      setLoading(true);
      try {
        const res = query.trim()
          ? await searchMovies(query.trim(), p)
          : await discover({ page: p, genre, sort, year });
        setTotalPages(Math.min(res.total_pages, 500));
        setMovies((prev) => {
          const next = reset ? res.results : [...prev, ...res.results];
          const seen = new Set<number>();
          return next.filter((m) => (seen.has(m.id) ? false : seen.add(m.id)));
        });
      } catch {
        if (reset) setMovies([]);
      } finally {
        setLoading(false);
      }
    },
    [genre, sort, year, query]
  );

  useEffect(() => {
    setPage(1);
    load(1, true);
  }, [load]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && page < totalPages) {
          const next = page + 1;
          setPage(next);
          load(next, false);
        }
      },
      { rootMargin: "600px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading, page, totalPages, load]);

  return (
    <div className="px-4 pb-20 pt-28 md:px-10">
      <div className="mb-6 flex flex-col gap-4">
        <h1 className="font-display text-4xl tracking-[0.15em] text-white md:text-5xl">
          {query.trim() ? `Results for “${query}”` : "All Movies"}
        </h1>

        {!query.trim() && (
          <>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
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

            <div className="flex flex-wrap gap-3">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-rose-500"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    Sort: {s.label}
                  </option>
                ))}
              </select>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-rose-500"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y ? `Year: ${y}` : "Year: Any"}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 md:gap-4">
        {movies.map((m, i) => (
          <MovieCard key={m.id} movie={m} onPlay={onPlay} index={i % 14} />
        ))}
        {loading &&
          Array.from({ length: 14 }).map((_, i) => <CardSkeleton key={`s${i}`} />)}
      </div>

      {!loading && movies.length === 0 && (
        <p className="py-20 text-center text-zinc-500">No movies found. Try another search.</p>
      )}

      <div ref={sentinel} className="h-10" />
    </div>
  );
}
