import { useRef } from "react";
import { Movie } from "../lib/tmdb";
import MovieCard, { CardSkeleton } from "./MovieCard";

interface Props {
  title: string;
  movies: Movie[];
  loading?: boolean;
  onPlay: (m: Movie) => void;
}

export default function Row({ title, movies, loading, onPlay }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.85), behavior: "smooth" });
  };

  return (
    <section className="group/row relative py-5">
      <div className="mb-3 flex items-end justify-between px-4 md:px-10">
        <h2 className="font-display text-2xl tracking-[0.14em] text-white md:text-3xl">
          {title}
        </h2>
        <div className="hidden gap-2 md:flex">
          <button
            onClick={() => scroll(-1)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:border-rose-500 hover:bg-rose-600"
            aria-label="Scroll left"
          >
            ‹
          </button>
          <button
            onClick={() => scroll(1)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:border-rose-500 hover:bg-rose-600"
            aria-label="Scroll right"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={ref}
        className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-smooth px-4 pb-2 md:gap-4 md:px-10"
      >
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="w-[140px] shrink-0 snap-start md:w-[180px]">
                <CardSkeleton />
              </div>
            ))
          : movies.map((m, i) => (
              <div key={m.id} className="w-[140px] shrink-0 snap-start md:w-[180px]">
                <MovieCard movie={m} onPlay={onPlay} index={i} />
              </div>
            ))}
      </div>
    </section>
  );
}
