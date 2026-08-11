import { useEffect, useMemo, useState } from "react";
import { COUNTRY_FLAG, Channel, TV_CATEGORIES, getChannels } from "../lib/livetv";
import StreamPlayer from "./StreamPlayer";

export default function LiveTV({ query }: { query: string }) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("all");
  const [country, setCountry] = useState("all");
  const [limit, setLimit] = useState(60);
  const [active, setActive] = useState<Channel | null>(null);

  useEffect(() => {
    getChannels()
      .then(setChannels)
      .catch(() => setChannels([]))
      .finally(() => setLoading(false));
  }, []);

  const countries = useMemo(() => {
    const c = new Map<string, number>();
    channels.forEach((ch) => c.set(ch.country, (c.get(ch.country) || 0) + 1));
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
  }, [channels]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((c) => {
      if (cat !== "all" && !c.categories.includes(cat)) return false;
      if (country !== "all" && c.country !== country) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [channels, cat, country, query]);

  useEffect(() => setLimit(60), [cat, country, query]);

  return (
    <div className="px-4 pb-20 pt-28 md:px-10">
      <div className="mb-6">
        <h1 className="font-display text-4xl tracking-[0.15em] text-white md:text-5xl">LIVE TV</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {loading ? "Loading channels..." : `${channels.length.toLocaleString()} free live channels worldwide.`}
        </p>
      </div>

      <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {TV_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              cat === c.id
                ? "bg-rose-600 text-white"
                : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/15"
            }`}
          >
            {c.icon} {c.name}
          </button>
        ))}
      </div>

      <select
        value={country}
        onChange={(e) => setCountry(e.target.value)}
        className="mb-6 rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-rose-500"
      >
        <option value="all">🌐 All Countries</option>
        {countries.map(([c, n]) => (
          <option key={c} value={c}>
            {COUNTRY_FLAG(c)} {c} ({n})
          </option>
        ))}
      </select>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filtered.slice(0, limit).map((c, i) => (
              <button
                key={c.id + i}
                onClick={() => setActive(c)}
                style={{ animationDelay: `${Math.min(i * 15, 350)}ms` }}
                className="group animate-fade-up flex h-28 flex-col items-center justify-center gap-2 rounded-xl border border-white/5 bg-[#0d0d14] p-3 transition hover:border-rose-500/60 hover:bg-[#12121c] hover:shadow-[0_14px_40px_-14px_rgba(225,29,72,0.55)]"
              >
                {c.logo ? (
                  <img
                    src={c.logo}
                    alt={c.name}
                    loading="lazy"
                    className="h-10 max-w-[80%] object-contain transition group-hover:scale-110"
                    onError={(e) => ((e.target as HTMLImageElement).style.visibility = "hidden")}
                  />
                ) : (
                  <span className="text-2xl">📺</span>
                )}
                <span className="line-clamp-2 text-center text-[11px] font-medium leading-tight text-zinc-300 group-hover:text-white">
                  {c.name}
                </span>
                <span className="text-[10px] text-zinc-600">
                  {COUNTRY_FLAG(c.country)} {c.quality || "LIVE"}
                </span>
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="py-20 text-center text-zinc-500">No channels match these filters.</p>
          )}

          {limit < filtered.length && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setLimit((l) => l + 60)}
                className="rounded-full border border-rose-500/50 bg-rose-600/10 px-8 py-3 text-sm font-bold uppercase tracking-[0.2em] text-rose-300 transition hover:bg-rose-600 hover:text-white"
              >
                Load More ({filtered.length - limit} left)
              </button>
            </div>
          )}
        </>
      )}

      {active && (
        <StreamPlayer
          title={active.name}
          subtitle={`${COUNTRY_FLAG(active.country)} ${active.categories.join(" · ")}`}
          hlsUrl={active.url}
          logo={active.logo}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
