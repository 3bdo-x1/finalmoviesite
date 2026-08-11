import { useCallback, useEffect, useRef, useState } from "react";
import Hls from "hls.js";

export interface StreamOption {
  label: string;
  tag?: string;
  active: boolean;
  onSelect: () => void;
}

interface Props {
  title: string;
  subtitle?: string;
  embedUrl?: string;
  hlsUrl?: string;
  logo?: string;
  loading?: boolean;
  options?: StreamOption[];
  onClose: () => void;
}

export default function StreamPlayer({
  title,
  subtitle,
  embedUrl,
  hlsUrl,
  logo,
  loading,
  options = [],
  onClose,
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isFs, setIsFs] = useState(false);
  const [hlsError, setHlsError] = useState(false);
  const [frameLoading, setFrameLoading] = useState(true);

  const toggleFullscreen = useCallback(async () => {
    const doc = document as any;
    const stage = stageRef.current as any;
    const fsEl =
      doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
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
        stage?.mozRequestFullScreen ||
        stage?.msRequestFullscreen;
      if (req) {
        await req.call(stage, { navigationUI: "hide" });
        setIsFs(true);
      } else if ((videoRef.current as any)?.webkitEnterFullscreen) {
        (videoRef.current as any).webkitEnterFullscreen();
      } else {
        setIsFs((v) => !v);
      }
    } catch {
      setIsFs((v) => !v);
    }
  }, []);

  useEffect(() => {
    const onFs = () => {
      const doc = document as any;
      setIsFs(!!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement));
    };
    const evts = ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange"];
    evts.forEach((e) => document.addEventListener(e, onFs));
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isFs) onClose();
      if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      evts.forEach((e) => document.removeEventListener(e, onFs));
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, isFs, toggleFullscreen]);

  /* HLS setup for live TV */
  useEffect(() => {
    if (!hlsUrl || !videoRef.current) return;
    const video = videoRef.current;
    setHlsError(false);
    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls({ lowLatencyMode: true, enableWorker: true, maxBufferLength: 30 });
      hls.loadSource(hlsUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls?.startLoad();
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls?.recoverMediaError();
          else setHlsError(true);
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = hlsUrl;
      video.play().catch(() => {});
    } else {
      setHlsError(true);
    }
    return () => hls?.destroy();
  }, [hlsUrl]);

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#050508]/97">
      <div className="min-h-full md:px-6 md:py-8">
        <div className="mx-auto w-full max-w-6xl overflow-hidden bg-[#0b0b10] ring-1 ring-white/10 md:rounded-2xl">
          <div
            ref={stageRef}
            className={`player-stage relative aspect-video w-full bg-black ${
              isFs ? "pseudo-fs" : ""
            }`}
          >
            {(loading || (embedUrl && frameLoading)) && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-black">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
                  <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
                    Connecting to stream
                  </p>
                </div>
              </div>
            )}

            {hlsUrl ? (
              <video
                ref={videoRef}
                controls
                autoPlay
                playsInline
                poster={logo}
                className="h-full w-full bg-black"
              />
            ) : embedUrl ? (
              <iframe
                key={embedUrl}
                src={embedUrl}
                title={title}
                allowFullScreen
                onLoad={() => setFrameLoading(false)}
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
                className="player-frame h-full w-full border-0"
              />
            ) : (
              !loading && (
                <div className="grid h-full place-items-center px-6 text-center text-sm text-zinc-500">
                  No stream available for this event yet. Try another source or check back closer to
                  kick-off.
                </div>
              )
            )}

            {hlsError && (
              <div className="absolute inset-x-0 bottom-14 mx-auto w-fit rounded-lg bg-amber-500/15 px-4 py-2 text-xs text-amber-300">
                This channel is offline or geo-blocked. Pick another channel.
              </div>
            )}

            <div className="absolute right-3 top-3 z-20 flex gap-2">
              <button
                onClick={toggleFullscreen}
                className="grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white ring-1 ring-white/20 transition hover:bg-rose-600"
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
                className="grid h-10 w-10 place-items-center rounded-full bg-black/70 text-xl text-white ring-1 ring-white/20 transition hover:bg-rose-600"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 p-4 md:p-6">
            <div className="flex items-center gap-3">
              {logo && (
                <img src={logo} alt="" className="h-10 w-10 rounded-lg bg-white/5 object-contain p-1" />
              )}
              <div className="min-w-0">
                <h2 className="truncate font-display text-2xl tracking-wide text-white">{title}</h2>
                {subtitle && (
                  <p className="text-[11px] uppercase tracking-[0.25em] text-rose-400">{subtitle}</p>
                )}
              </div>
              <span className="ml-auto flex items-center gap-1.5 rounded-full bg-rose-600/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" /> Live
              </span>
            </div>

            {options.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-white/5 pt-3">
                <span className="mr-1 self-center text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  Servers
                </span>
                {options.map((o, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setFrameLoading(true);
                      o.onSelect();
                    }}
                    className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                      o.active ? "bg-rose-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/15"
                    }`}
                  >
                    {o.label}
                    {o.tag && (
                      <span className="rounded bg-white/15 px-1 text-[9px] font-bold">{o.tag}</span>
                    )}
                  </button>
                ))}
              </div>
            )}
            <p className="text-[11px] text-zinc-600">
              Press <b className="text-zinc-400">F</b> for fullscreen. If a stream drops, switch
              servers above.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
