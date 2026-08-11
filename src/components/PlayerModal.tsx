import { useCallback, useEffect, useRef, useState } from "react";
import { Movie, SERVERS, getMovie, img, trailerOf } from "../lib/tmdb";
import DownloadPanel from "./DownloadPanel";

interface Props {
  movie: Movie;
  onClose: () => void;
  onSelect: (m: Movie) => void;
  isSaved: (id: number) => boolean;
  toggleSave: (m: Movie) => void;
}

export default function PlayerModal({ movie, onClose, onSelect, isSaved, toggleSave }: Props) {
  const [details, setDetails] = useState<Movie | null>(null);
  const [server, setServer] = useState(0);
  const [mode, setMode] = useState<"movie" | "trailer">("movie");
  const [loadingFrame, setLoadingFrame] = useState(true);
  const [showDownload, setShowDownload] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  /* --- Fullscreen (with vendor + iOS fallbacks) --- */
  const toggleFullscreen = useCallback(async () => {
    const doc = document as any;
    const stage = stageRef.current as any;
    const frame = frameRef.current as any;
    const fsEl =
      doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement ||
      doc.msFullscreenElement;

    try {
      if (fsEl) {
        await (doc.exitFullscreen?.() ??
          doc.webkitExitFullscreen?.() ??
          doc.mozCancelFullScreen?.() ??
          doc.msExitFullscreen?.());
        setIsFs(false);
        return;
      }
      const req =
        stage?.requestFullscreen ||
        stage?.webkitRequestFullscreen ||
        stage?.webkitRequestFullScreen ||
        stage?.mozRequestFullScreen ||
        stage?.msRequestFullscreen;
      if (req) {
        await req.call(stage, { navigationUI: "hide" });
        setIsFs(true);
      } else if (frame?.webkitEnterFullscreen) {
        frame.webkitEnterFullscreen(); // iOS Safari
        setIsFs(true);
      } else {
        setIsFs((v) => !v); // CSS pseudo-fullscreen fallback
      }
    } catch {
      setIsFs((v) => !v);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const doc = document as any;
      setIsFs(
        !!(
          doc.fullscreenElement ||
          doc.webkitFullscreenElement ||
          doc.mozFullScreenElement ||
          doc.msFullscreenElement
        )
      );
    };
    const evts = [
      "fullscreenchange",
      "webkitfullscreenchange",
      "mozfullscreenchange",
      "MSFullscreenChange",
    ];
    evts.forEach((e) => document.addEventListener(e, onFsChange));
    return () => evts.forEach((e) => document.removeEventListener(e, onFsChange));
  }, []);

  useEffect(() => {
    setDetails(null);
    setServer(0);
    setMode("movie");
    setLoadingFrame(true);
    setShowDownload(false);
    let alive = true;
    getMovie(movie.id)
      .then((d) => alive && setDetails(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [movie.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isFs) onClose();
      if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, isFs, toggleFullscreen]);

  const data = details || movie;
  const trailer = trailerOf(details);
  const src =
    mode === "trailer" && trailer
      ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`
      : SERVERS[server].url(movie.id, details?.imdb_id);

  const saved = isSaved(movie.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#050508]/95">
      <div className="min-h-full px-0 py-0 md:px-6 md:py-8">
        <div className="mx-auto w-full max-w-6xl overflow-hidden bg-[#0b0b10] shadow-2xl ring-1 ring-white/10 md:rounded-2xl">
          {/* Player */}
          <div
            ref={stageRef}
            className={`player-stage relative aspect-video w-full bg-black ${
              isFs ? "pseudo-fs" : ""
            }`}
          >
            {loadingFrame && (
              <div className="absolute inset-0 grid place-items-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
                  <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Loading stream</p>
                </div>
              </div>
            )}
            <iframe
              key={src}
              ref={frameRef}
              src={src}
              title={data.title}
              allowFullScreen
              // @ts-expect-error legacy vendor fullscreen attributes
              webkitallowfullscreen="true"
              mozallowfullscreen="true"
              onLoad={() => setLoadingFrame(false)}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture; web-share; accelerometer; gyroscope; clipboard-write"
              className="player-frame relative h-full w-full border-0"
            />

            <div className="pointer-events-none absolute right-3 top-3 z-10 flex gap-2">
              <button
                onClick={toggleFullscreen}
                className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white ring-1 ring-white/20 transition hover:bg-rose-600"
                aria-label="Fullscreen"
                title={isFs ? "Exit fullscreen" : "Fullscreen"}
              >
                {isFs ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                    <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round" />
                  </svg>
                )}
              </button>
              <button
                onClick={onClose}
                className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full bg-black/70 text-xl text-white ring-1 ring-white/20 transition hover:bg-rose-600"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Servers */}
          <div className="flex flex-wrap items-center gap-2 border-b border-white/5 bg-[#0e0e15] px-4 py-3 md:px-6">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Servers
            </span>
            {SERVERS.map((s, i) => (
              <button
                key={s.name}
                onClick={() => {
                  setServer(i);
                  setMode("movie");
                  setLoadingFrame(true);
                }}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  mode === "movie" && server === i
                    ? "bg-rose-600 text-white"
                    : "bg-white/5 text-zinc-300 hover:bg-white/15"
                }`}
              >
                {s.name}
                <span
                  className={`rounded px-1 text-[9px] font-bold ${
                    mode === "movie" && server === i
                      ? "bg-white/25 text-white"
                      : "bg-white/10 text-zinc-400"
                  }`}
                >
                  {s.tag}
                </span>
              </button>
            ))}
            {trailer && (
              <button
                onClick={() => {
                  setMode("trailer");
                  setLoadingFrame(true);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  mode === "trailer"
                    ? "bg-amber-500 text-black"
                    : "bg-white/5 text-amber-300 hover:bg-white/15"
                }`}
              >
                ▶ Trailer
              </button>
            )}
            <button
              onClick={() => setShowDownload(true)}
              className="ml-auto flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-500"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
                <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" strokeLinecap="round" />
              </svg>
              Download
            </button>
          </div>

          {/* Details */}
          <div className="grid gap-6 p-4 md:grid-cols-[180px_1fr] md:p-6">
            <img
              src={img(data.poster_path, "w500")}
              alt={data.title}
              className="hidden w-full rounded-xl ring-1 ring-white/10 md:block"
            />
            <div>
              <h2 className="font-display text-3xl tracking-wide text-white md:text-4xl">
                {data.title}
              </h2>
              {details?.tagline && (
                <p className="mt-1 text-sm italic text-rose-400/80">{details.tagline}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-400">
                <span className="font-semibold text-amber-400">
                  ★ {data.vote_average?.toFixed(1)}
                </span>
                <span>{data.release_date?.slice(0, 4)}</span>
                {details?.runtime ? <span>{details.runtime} min</span> : null}
                <button
                  onClick={() => setShowDownload(true)}
                  className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  ↓ Download
                </button>
                <button
                  onClick={() => toggleSave(data)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                    saved
                      ? "bg-rose-600 text-white"
                      : "border border-white/20 text-white hover:bg-white/10"
                  }`}
                >
                  {saved ? "✓ In My List" : "+ My List"}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {details?.genres?.map((g) => (
                  <span
                    key={g.id}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-wider text-zinc-300"
                  >
                    {g.name}
                  </span>
                ))}
              </div>

              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-300">
                {data.overview || "No description available."}
              </p>

              {details?.credits?.cast?.length ? (
                <div className="mt-5">
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                    Top Cast
                  </h3>
                  <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                    {details.credits.cast.slice(0, 12).map((c) => (
                      <div key={c.id} className="w-20 shrink-0 text-center">
                        <div className="h-20 w-20 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
                          {c.profile_path ? (
                            <img
                              src={img(c.profile_path, "w185")}
                              alt={c.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-lg text-zinc-600">
                              ?
                            </div>
                          )}
                        </div>
                        <p className="mt-1 truncate text-[11px] font-medium text-zinc-200">
                          {c.name}
                        </p>
                        <p className="truncate text-[10px] text-zinc-500">{c.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Similar */}
          {details?.similar?.results?.length ? (
            <div className="border-t border-white/5 p-4 md:p-6">
              <h3 className="mb-3 font-display text-xl tracking-[0.15em] text-white">
                More Like This
              </h3>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {details.similar.results
                  .filter((s) => s.poster_path)
                  .slice(0, 12)
                  .map((s) => (
                    <button
                      key={s.id}
                      onClick={() => onSelect(s)}
                      className="group overflow-hidden rounded-lg ring-1 ring-white/5 transition hover:ring-rose-500"
                    >
                      <img
                        src={img(s.poster_path, "w342")}
                        alt={s.title}
                        loading="lazy"
                        className="aspect-[2/3] w-full object-cover transition group-hover:scale-105"
                      />
                    </button>
                  ))}
              </div>
            </div>
          ) : null}

          <p className="border-t border-white/5 px-4 py-4 text-center text-[11px] text-zinc-600 md:px-6">
            Stream not loading? Switch to another server above — all servers are verified working.
          </p>
        </div>
      </div>

      {showDownload && (
        <DownloadPanel
          movie={data}
          imdbId={details?.imdb_id}
          onClose={() => setShowDownload(false)}
        />
      )}
    </div>
  );
}
