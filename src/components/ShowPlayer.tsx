import { useCallback, useEffect, useRef, useState } from "react";
import { Episode, Show, TV_SERVERS, img } from "../lib/tmdb";

interface Props {
  show: Show;
  season: number;
  episodes: Episode[];
  onSeason: (n: number) => void;
  onClose: () => void;
}

export default function ShowPlayer({ show, season, episodes, onSeason, onClose }: Props) {
  const [ep, setEp] = useState(1);
  const [server, setServer] = useState(0);
  const [isFs, setIsFs] = useState(false);
  const [frameLoading, setFrameLoading] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => setEp(1), [season, show.id]);

  const toggleFullscreen = useCallback(async () => {
    const doc = document as any;
    const stage = stageRef.current as any;
    const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement;
    try {
      if (fsEl) {
        await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.() ?? doc.mozCancelFullScreen?.());
        setIsFs(false);
        return;
      }
      const req =
        stage?.requestFullscreen ||
        stage?.webkitRequestFullscreen ||
        stage?.mozRequestFullScreen ||
        stage?.msRequestFullscreen;
      if (req) {
        await req.call(stage, { navigationUI: "hide" });
        setIsFs(true);
      } else setIsFs((v) => !v);
    } catch {
      setIsFs((v) => !v);
    }
  }, []);

  useEffect(() => {
    const onFs = () => {
      const doc = document as any;
      setIsFs(!!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement));
    };
    ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange"].forEach((e) =>
      document.addEventListener(e, onFs)
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isFs) onClose();
      if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange"].forEach((e) =>
        document.removeEventListener(e, onFs)
      );
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, isFs, toggleFullscreen]);

  const src = TV_SERVERS[server].url(show.id, season, ep);
  const seasons = (show.seasons || []).filter((s) => s.season_number > 0);
  const current = episodes.find((e) => e.episode_number === ep);

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#050508]/97">
      <div className="min-h-full md:px-6 md:py-8">
        <div className="mx-auto w-full max-w-6xl overflow-hidden bg-[#0b0b10] ring-1 ring-white/10 md:rounded-2xl">
          <div
            ref={stageRef}
            className={`player-stage relative aspect-video w-full bg-black ${isFs ? "pseudo-fs" : ""}`}
          >
            {frameLoading && (
              <div className="absolute inset-0 grid place-items-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
              </div>
            )}
            <iframe
              key={src}
              src={src}
              title={show.name}
              allowFullScreen
              onLoad={() => setFrameLoading(false)}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              className="player-frame relative h-full w-full border-0"
            />
            <div className="absolute right-3 top-3 z-20 flex gap-2">
              <button
                onClick={toggleFullscreen}
                className="grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white ring-1 ring-white/20 hover:bg-rose-600"
                aria-label="Fullscreen"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                  {isFs ? (
                    <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" strokeLinecap="round" />
                  ) : (
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round" />
                  )}
                </svg>
              </button>
              <button
                onClick={onClose}
                className="grid h-10 w-10 place-items-center rounded-full bg-black/70 text-xl text-white ring-1 ring-white/20 hover:bg-rose-600"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-white/5 bg-[#0e0e15] px-4 py-3 md:px-6">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Servers
            </span>
            {TV_SERVERS.map((s, i) => (
              <button
                key={s.name}
                onClick={() => {
                  setServer(i);
                  setFrameLoading(true);
                }}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  server === i ? "bg-rose-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/15"
                }`}
              >
                {s.name}
                <span className="rounded bg-white/15 px-1 text-[9px] font-bold">{s.tag}</span>
              </button>
            ))}
          </div>

          <div className="p-4 md:p-6">
            <h2 className="font-display text-3xl tracking-wide text-white">{show.name}</h2>
            <p className="mt-1 text-sm text-rose-400">
              Season {season} · Episode {ep}
              {current ? ` — ${current.name}` : ""}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300">
              {current?.overview || show.overview}
            </p>

            {seasons.length > 0 && (
              <select
                value={season}
                onChange={(e) => onSeason(Number(e.target.value))}
                className="mt-5 rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-rose-500"
              >
                {seasons.map((s) => (
                  <option key={s.id} value={s.season_number}>
                    Season {s.season_number} ({s.episode_count} eps)
                  </option>
                ))}
              </select>
            )}

            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {episodes.map((e) => (
                <button
                  key={e.id}
                  onClick={() => {
                    setEp(e.episode_number);
                    setFrameLoading(true);
                  }}
                  className={`flex gap-3 rounded-xl border p-2 text-left transition ${
                    ep === e.episode_number
                      ? "border-rose-500 bg-rose-600/10"
                      : "border-white/5 bg-white/[0.02] hover:border-white/20"
                  }`}
                >
                  <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-black/40">
                    {e.still_path ? (
                      <img
                        src={img(e.still_path, "w300")}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-zinc-700">▶</div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      {e.episode_number}. {e.name}
                    </p>
                    <p className="line-clamp-2 text-[11px] text-zinc-500">{e.overview}</p>
                  </div>
                </button>
              ))}
              {episodes.length === 0 && (
                <p className="col-span-full py-6 text-center text-sm text-zinc-600">
                  Loading episodes...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
