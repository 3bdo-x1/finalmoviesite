import { useEffect, useState } from "react";

export default function Intro({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState(0); // 0 build, 1 hold, 2 exit

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 1500);
    const t2 = setTimeout(() => setPhase(2), 3000);
    const t3 = setTimeout(onDone, 3800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone]);

  const name = "AHMAD KHALED";

  return (
    <div
      className={`fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#050508] transition-all duration-700 ${
        phase === 2 ? "pointer-events-none scale-110 opacity-0" : "opacity-100"
      }`}
    >
      {/* ambient glows */}
      <div className="intro-glow absolute h-[60vw] w-[60vw] rounded-full bg-rose-700/25 blur-[120px]" />
      <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(0deg,#fff_0,#fff_1px,transparent_1px,transparent_4px)]" />

      {/* sweeping light */}
      <div className="intro-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/12 to-transparent" />

      <div className="relative flex flex-col items-center px-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="intro-line block h-px w-16 bg-gradient-to-r from-transparent to-rose-500" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.6em] text-rose-400/90">
            Presents
          </span>
          <span className="intro-line block h-px w-16 bg-gradient-to-l from-transparent to-rose-500" />
        </div>

        <div className="name-3d-in name-3d-float">
          <h1 className="name-3d flex flex-wrap justify-center font-display text-[13vw] leading-none tracking-[0.12em] md:text-[8.5vw]">
            {name.split("").map((ch, i) => (
              <span
                key={i}
                className="intro-letter inline-block"
                style={{ animationDelay: `${i * 85}ms` }}
              >
                {ch === " " ? "\u00A0\u00A0" : ch}
              </span>
            ))}
          </h1>
        </div>

        <div className="intro-bar mt-6 h-[3px] w-0 rounded-full bg-gradient-to-r from-rose-600 via-rose-400 to-rose-600 shadow-[0_0_20px_rgba(225,29,72,0.8)]" />

        <p
          className={`mt-6 text-[10px] uppercase tracking-[0.55em] text-zinc-500 transition-opacity duration-700 ${
            phase >= 1 ? "opacity-100" : "opacity-0"
          }`}
        >
          Khaled Cinema
        </p>
      </div>

      <button
        onClick={onDone}
        className="absolute bottom-8 rounded-full border border-white/15 px-5 py-2 text-[10px] uppercase tracking-[0.3em] text-zinc-400 transition hover:border-rose-500 hover:text-white"
      >
        Skip
      </button>
    </div>
  );
}
