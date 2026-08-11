import { useEffect, useState } from "react";

export type View = "home" | "browse" | "shows" | "sports" | "tv" | "list";

interface Props {
  view: View;
  setView: (v: View) => void;
  query: string;
  setQuery: (q: string) => void;
  savedCount: number;
}

export default function Header({ view, setView, query, setQuery, savedCount }: Props) {
  const [solid, setSolid] = useState(false);
  const [openSearch, setOpenSearch] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const nav: { key: View; label: string }[] = [
    { key: "home", label: "Home" },
    { key: "browse", label: "Movies" },
    { key: "shows", label: "TV Shows" },
    { key: "sports", label: "🔴 Sports" },
    { key: "tv", label: "Live TV" },
    { key: "list", label: "My List" },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        solid || view !== "home"
          ? "border-b border-white/5 bg-[#07070a]/95 backdrop-blur-xl"
          : "bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <div className="flex items-center gap-4 px-4 py-3 md:px-10">
        <button
          onClick={() => {
            setQuery("");
            setView("home");
            window.scrollTo({ top: 0 });
          }}
          className="group font-display text-xl tracking-[0.42em] text-rose-500 md:text-2xl"
          style={{ perspective: "600px" }}
        >
          <span className="logo-3d inline-block transition-transform duration-500 group-hover:[transform:rotateY(18deg)_rotateX(8deg)_scale(1.06)]">
            KHALED
          </span>
        </button>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <button
              key={n.key}
              onClick={() => {
                if (n.key !== "browse") setQuery("");
                setView(n.key);
                window.scrollTo({ top: 0 });
              }}
              className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition ${
                view === n.key ? "text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              {n.label}
              {n.key === "list" && savedCount > 0 && (
                <span className="ml-1 rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">
                  {savedCount}
                </span>
              )}
              {view === n.key && (
                <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-rose-500" />
              )}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div
            className={`flex items-center overflow-hidden rounded-full border transition-all duration-300 ${
              openSearch || query
                ? "w-44 border-white/20 bg-black/60 px-3 md:w-72"
                : "w-10 border-transparent bg-white/5"
            }`}
          >
            <button
              onClick={() => setOpenSearch((v) => !v)}
              className="grid h-10 w-8 shrink-0 place-items-center text-zinc-300"
              aria-label="Search"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value) setView("browse");
              }}
              placeholder="Search movies..."
              className={`h-10 w-full bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none ${
                openSearch || query ? "block" : "hidden"
              }`}
            />
          </div>

          <button
            onClick={() => {
              setView("browse");
              setQuery("");
            }}
            className="hidden rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-rose-500 md:block"
          >
            Browse All
          </button>
        </div>
      </div>

      <nav className="no-scrollbar flex gap-1 overflow-x-auto border-t border-white/5 px-3 py-2 md:hidden">
        {nav.map((n) => (
          <button
            key={n.key}
            onClick={() => {
              if (n.key !== "browse") setQuery("");
              setView(n.key);
            }}
            className={`shrink-0 rounded-md px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
              view === n.key ? "bg-rose-600 text-white" : "text-zinc-400"
            }`}
          >
            {n.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
