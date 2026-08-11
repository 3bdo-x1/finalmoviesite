import { useEffect, useMemo, useState } from "react";
import {
  Match,
  Sport,
  Stream,
  badgeUrl,
  getLiveMatches,
  getMatchesBySport,
  getSports,
  getStreams,
  getTodayMatches,
  iconFor,
  isLiveNow,
  posterUrl,
} from "../lib/sports";
import StreamPlayer from "./StreamPlayer";

export default function Sports() {
  const [sports, setSports] = useState<Sport[]>([]);
  const [tab, setTab] = useState<string>("live");
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [active, setActive] = useState<Match | null>(null);
  const [streams, setStreams] = useState<Stream[]>([]);
  const [streamIdx, setStreamIdx] = useState(0);
  const [loadingStreams, setLoadingStreams] = useState(false);

  useEffect(() => {
    getSports()
      .then(setSports)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    const p =
      tab === "live" ? getLiveMatches() : tab === "today" ? getTodayMatches() : getMatchesBySport(tab);
    p.then((m) => {
      if (!alive) return;
      setMatches(m || []);
      setLoading(false);
    }).catch(() => {
      if (!alive) return;
      setError(true);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [tab]);

  const open = async (m: Match) => {
    setActive(m);
    setStreams([]);
    setStreamIdx(0);
    setLoadingStreams(true);
    const all: Stream[] = [];
    for (const s of m.sources.slice(0, 4)) {
      try {
        const r = await getStreams(s.source, s.id);
        if (r?.length) all.push(...r);
      } catch {
        /* skip */
      }
    }
    setStreams(all);
    setLoadingStreams(false);
  };

  const sorted = useMemo(
    () => [...matches].sort((a, b) => Number(isLiveNow(b)) - Number(isLiveNow(a)) || a.date - b.date),
    [matches]
  );

  const tabs = [
    { id: "live", name: "🔴 Live Now" },
    { id: "today", name: "📅 Today" },
    ...sports.map((s) => ({ id: s.id, name: `${iconFor(s.id)} ${s.name}` })),
  ];

  return (
    <div className="px-4 pb-20 pt-28 md:px-10">
      <div className="mb-6">
        <h1 className="font-display text-4xl tracking-[0.15em] text-white md:text-5xl">
          LIVE SPORTS
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Cricket, football, F1, boxing, NBA and more — streaming live and free.
        </p>
      </div>

      <div className="no-scrollbar -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              tab === t.id
                ? "bg-rose-600 text-white"
                : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/15"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-36 rounded-2xl" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-8 text-center text-sm text-amber-300">
          Sports feed is temporarily unreachable. Try another category or refresh.
        </div>
      )}

      {!loading && !error && sorted.length === 0 && (
        <p className="py-20 text-center text-zinc-500">No matches in this category right now.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sorted.map((m, i) => {
          const live = isLiveNow(m);
          return (
            <button
              key={m.id + i}
              onClick={() => open(m)}
              style={{ animationDelay: `${Math.min(i * 30, 400)}ms` }}
              className="group animate-fade-up overflow-hidden rounded-2xl border border-white/5 bg-[#0d0d14] text-left transition hover:border-rose-500/50 hover:shadow-[0_18px_50px_-16px_rgba(225,29,72,0.5)]"
            >
              <div className="relative h-28 w-full overflow-hidden bg-gradient-to-br from-rose-900/30 to-black">
                {m.poster && (
                  <img
                    src={posterUrl(m.poster)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover opacity-60 transition group-hover:scale-105 group-hover:opacity-80"
                    onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center gap-4">
                  {m.teams?.home?.badge && (
                    <img
                      src={badgeUrl(m.teams.home.badge)}
                      alt=""
                      className="h-14 w-14 object-contain drop-shadow-lg"
                    />
                  )}
                  {m.teams?.home && m.teams?.away && (
                    <span className="font-display text-xl text-white/70">VS</span>
                  )}
                  {m.teams?.away?.badge && (
                    <img
                      src={badgeUrl(m.teams.away.badge)}
                      alt=""
                      className="h-14 w-14 object-contain drop-shadow-lg"
                    />
                  )}
                  {!m.teams?.home?.badge && !m.teams?.away?.badge && (
                    <span className="text-4xl">{iconFor(m.category)}</span>
                  )}
                </div>
                {live && (
                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Live
                  </span>
                )}
                <span className="absolute right-3 top-3 rounded-md bg-black/70 px-2 py-0.5 text-[10px] uppercase tracking-wider text-zinc-300">
                  {iconFor(m.category)} {m.category}
                </span>
              </div>
              <div className="p-4">
                <p className="line-clamp-2 text-sm font-semibold text-white">{m.title}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {new Date(m.date).toLocaleString([], {
                    weekday: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {m.sources?.length ? ` · ${m.sources.length} sources` : ""}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {active && (
        <StreamPlayer
          title={active.title}
          subtitle={`${iconFor(active.category)} ${active.category.toUpperCase()}`}
          embedUrl={streams[streamIdx]?.embedUrl}
          loading={loadingStreams}
          onClose={() => setActive(null)}
          options={streams.map((s, i) => ({
            label: `Khaled ${i + 1}`,
            tag: `${s.hd ? "HD" : "SD"} · ${s.language}`,
            active: i === streamIdx,
            onSelect: () => setStreamIdx(i),
          }))}
        />
      )}
    </div>
  );
}
