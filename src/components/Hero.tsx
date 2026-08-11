import { useEffect, useState } from "react";
import { Movie, img } from "../lib/tmdb";

interface Props {
  movies: Movie[];
  onPlay: (m: Movie) => void;
}

export default function Hero({ movies, onPlay }: Props) {
  const [i, setI] = useState(0);
  const slides = movies.slice(0, 6);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 8000);
    return () => clearInterval(t);
  }, [slides.length]);

  const m = slides[i];

  if (!m)
    return (
      <div className="skeleton h-[78vh] w-full" />
    );

  return (
    <section className="relative h-[82vh] min-h-[520px] w-full overflow-hidden">
      {slides.map((s, idx) => (
        <img
          key={s.id}
          src={img(s.backdrop_path || s.poster_path, "original")}
          alt={s.title}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ${
            idx === i ? "scale-100 opacity-100" : "scale-105 opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-transparent to-black/60" />

      <div className="relative z-10 flex h-full max-w-3xl flex-col justify-end gap-4 px-4 pb-20 md:px-10 md:pb-24">
        <div key={m.id} className="animate-fade-up">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-600/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-rose-300">
            Featured on Khaled
          </span>
          <h1 className="font-display text-5xl leading-none tracking-wide text-white text-glow md:text-7xl">
            {m.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-300">
            <span className="font-semibold text-amber-400">★ {m.vote_average.toFixed(1)}</span>
            <span>{m.release_date?.slice(0, 4)}</span>
            <span className="rounded border border-white/20 px-1.5 py-0.5 text-[11px] uppercase tracking-wider">
              HD
            </span>
          </div>
          <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-zinc-300 md:text-base">
            {m.overview}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onPlay(m)}
              className="flex items-center gap-2 rounded-lg bg-rose-600 px-7 py-3 text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-rose-900/40 transition hover:bg-rose-500 hover:shadow-rose-700/50"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
                <path d="M8 5v14l11-7z" />
              </svg>
              Play Now
            </button>
            <button
              onClick={() => onPlay(m)}
              className="rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-white backdrop-blur transition hover:bg-white/20"
            >
              More Info
            </button>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              className={`h-1 rounded-full transition-all ${
                idx === i ? "w-10 bg-rose-500" : "w-4 bg-white/30 hover:bg-white/60"
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
