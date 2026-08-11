import { useEffect, useState } from "react";
import { DownloadInfo, Movie, getDownloads, magnetOf } from "../lib/tmdb";

export default function DownloadPanel({
  movie,
  imdbId,
  onClose,
}: {
  movie: Movie;
  imdbId?: string;
  onClose: () => void;
}) {
  const [data, setData] = useState<DownloadInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getDownloads(imdbId, movie.title)
      .then((d) => alive && setData(d))
      .catch(() => alive && setData(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [imdbId, movie.title]);

  const mirrors = [
    { name: "Direct Download Server", url: `https://dl.vidsrc.vip/movie/${movie.id}` },
    {
      name: "Search on Internet Archive",
      url: `https://archive.org/search?query=${encodeURIComponent(movie.title)}`,
    },
  ];

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d14] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
          <div>
            <h3 className="font-display text-xl tracking-[0.18em] text-white">DOWNLOAD</h3>
            <p className="truncate text-xs text-zinc-500">{movie.title}</p>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/5 text-white transition hover:bg-rose-600"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          {loading && (
            <div className="flex items-center gap-3 py-6 text-sm text-zinc-400">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
              Finding download sources...
            </div>
          )}

          {!loading && data && data.torrents.length > 0 && (
            <>
              <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-zinc-500">
                Available Qualities
              </p>
              <div className="space-y-2">
                {data.torrents.map((t) => (
                  <div
                    key={t.hash}
                    className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3 transition hover:border-rose-500/40"
                  >
                    <span className="grid h-11 w-14 shrink-0 place-items-center rounded-lg bg-rose-600/15 text-xs font-bold text-rose-300">
                      {t.quality}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {t.quality} · {t.type?.toUpperCase()} · {t.video_codec}
                      </p>
                      <p className="text-xs text-zinc-500">{t.size}</p>
                    </div>
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-rose-500"
                    >
                      File
                    </a>
                    <a
                      href={magnetOf(t, data.title)}
                      className="rounded-lg border border-white/15 px-3 py-2 text-xs font-bold uppercase tracking-wider text-zinc-200 transition hover:bg-white/10"
                    >
                      Magnet
                    </a>
                  </div>
                ))}
              </div>
            </>
          )}

          {!loading && (!data || data.torrents.length === 0) && (
            <p className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
              No direct file found for this title yet. Try the mirrors below.
            </p>
          )}

          <p className="mb-2 mt-5 text-[11px] uppercase tracking-[0.25em] text-zinc-500">
            Mirrors
          </p>
          <div className="space-y-2">
            {mirrors.map((m) => (
              <a
                key={m.name}
                href={m.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-zinc-200 transition hover:border-rose-500/40 hover:bg-white/[0.06]"
              >
                {m.name}
                <span className="text-rose-400">↗</span>
              </a>
            ))}
          </div>

          <p className="mt-5 text-[11px] leading-relaxed text-zinc-600">
            Downloads are provided by third-party public sources. Please respect copyright laws in
            your country.
          </p>
        </div>
      </div>
    </div>
  );
}
