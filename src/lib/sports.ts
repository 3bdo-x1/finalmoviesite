const BASE = "https://streamed.pk/api";
const PROXY = (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`;

export interface Sport {
  id: string;
  name: string;
}

export interface Team {
  name: string;
  badge?: string;
}

export interface Source {
  source: string;
  id: string;
}

export interface Match {
  id: string;
  title: string;
  category: string;
  date: number;
  poster?: string;
  popular: boolean;
  teams?: { home?: Team; away?: Team };
  sources: Source[];
}

export interface Stream {
  id: string;
  streamNo: number;
  language: string;
  hd: boolean;
  embedUrl: string;
  source: string;
}

async function api<T>(path: string): Promise<T> {
  const url = `${BASE}${path}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as T;
  } catch {
    const res = await fetch(PROXY(url));
    if (!res.ok) throw new Error("sports api unavailable");
    return (await res.json()) as T;
  }
}

export const getSports = () => api<Sport[]>("/sports");
export const getLiveMatches = () => api<Match[]>("/matches/live");
export const getTodayMatches = () => api<Match[]>("/matches/all-today");
export const getMatchesBySport = (sport: string) => api<Match[]>(`/matches/${sport}`);
export const getStreams = (source: string, id: string) =>
  api<Stream[]>(`/stream/${source}/${id}`);

export const badgeUrl = (badge?: string) =>
  badge ? `${BASE}/images/badge/${badge}.webp` : "";
export const posterUrl = (poster?: string) =>
  poster ? `${BASE}/images/poster/${poster}.webp` : "";

export const SPORT_ICONS: Record<string, string> = {
  football: "⚽",
  soccer: "⚽",
  cricket: "🏏",
  basketball: "🏀",
  tennis: "🎾",
  "american-football": "🏈",
  hockey: "🏒",
  baseball: "⚾",
  golf: "⛳",
  motor: "🏎️",
  "motor-sports": "🏎️",
  fight: "🥊",
  boxing: "🥊",
  mma: "🥋",
  rugby: "🏉",
  darts: "🎯",
  afl: "🏉",
  billiards: "🎱",
  other: "🏅",
};

export const iconFor = (id: string) => SPORT_ICONS[id] || "🏅";

export const isLiveNow = (m: Match) => {
  const now = Date.now();
  return m.date <= now && now <= m.date + 3.5 * 60 * 60 * 1000;
};
