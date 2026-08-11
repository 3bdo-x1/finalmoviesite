const API = "https://iptv-org.github.io/api";

export interface RawChannel {
  id: string;
  name: string;
  country: string;
  categories: string[];
  logo?: string;
  closed?: string | null;
  is_nsfw?: boolean;
}

export interface RawStream {
  channel: string | null;
  title?: string;
  url: string;
  quality?: string | null;
  label?: string | null;
}

export interface Channel {
  id: string;
  name: string;
  country: string;
  categories: string[];
  logo?: string;
  url: string;
  quality?: string | null;
}

let cache: Channel[] | null = null;

export async function getChannels(): Promise<Channel[]> {
  if (cache) return cache;
  const [chRes, stRes] = await Promise.all([
    fetch(`${API}/channels.json`),
    fetch(`${API}/streams.json`),
  ]);
  const channels: RawChannel[] = await chRes.json();
  const streams: RawStream[] = await stRes.json();

  const byId = new Map<string, RawChannel>();
  channels.forEach((c) => byId.set(c.id, c));

  const seen = new Set<string>();
  const out: Channel[] = [];

  for (const s of streams) {
    if (!s.channel || !s.url || seen.has(s.channel)) continue;
    if (s.label === "Geo-blocked") continue;
    const c = byId.get(s.channel);
    if (!c || c.closed || c.is_nsfw) continue;
    seen.add(s.channel);
    out.push({
      id: c.id,
      name: c.name,
      country: c.country,
      categories: c.categories?.length ? c.categories : ["general"],
      logo: c.logo,
      url: s.url,
      quality: s.quality,
    });
  }

  out.sort((a, b) => a.name.localeCompare(b.name));
  cache = out;
  return out;
}

export const TV_CATEGORIES = [
  { id: "all", name: "All", icon: "📺" },
  { id: "sports", name: "Sports", icon: "🏆" },
  { id: "news", name: "News", icon: "📰" },
  { id: "movies", name: "Movies", icon: "🎬" },
  { id: "entertainment", name: "Entertainment", icon: "🎭" },
  { id: "music", name: "Music", icon: "🎵" },
  { id: "kids", name: "Kids", icon: "🧸" },
  { id: "documentary", name: "Documentary", icon: "🌍" },
  { id: "series", name: "Series", icon: "🍿" },
  { id: "comedy", name: "Comedy", icon: "😂" },
  { id: "lifestyle", name: "Lifestyle", icon: "✨" },
  { id: "science", name: "Science", icon: "🔬" },
];

export const COUNTRY_FLAG = (code: string) =>
  code && code.length === 2
    ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)))
    : "🌐";
