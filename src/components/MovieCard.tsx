import { Movie, img } from "../lib/tmdb";

interface Props {
  movie: Movie;
  onPlay: (m: Movie) => void;
  index?: number;
}

export default function MovieCard({ movie, onPlay, index = 0 }: Props) {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  return (
    <button
      onClick={() => onPlay(movie)}
      style={{ animationDelay: `${Math.min(index * 35, 500)}ms` }}
      className="group relative w-full text-left animate-fade-up focus:outline-none"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#14141c] ring-1 ring-white/5 transition-all duration-300 group-hover:ring-rose-500/60 group-hover:shadow-[0_18px_50px_-12px_rgba(225,29,72,0.55)]">
        <img
          src={img(movie.poster_path, "w500")}
          alt={movie.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-70 transition-opacity group-hover:opacity-95" />

        <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-amber-400 backdrop-blur">
          ★ {rating}
        </span>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-600/95 shadow-lg shadow-rose-900/50 transition-transform duration-300 group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 fill-white">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="line-clamp-2 text-sm font-semibold leading-tight text-white">
            {movie.title}
          </p>
          <p className="mt-0.5 text-[11px] uppercase tracking-wider text-zinc-400">{year}</p>
        </div>
      </div>
    </button>
  );
}

export function CardSkeleton() {
  return <div className="skeleton aspect-[2/3] w-full rounded-xl" />;
}
