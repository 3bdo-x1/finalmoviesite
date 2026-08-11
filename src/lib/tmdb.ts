const API_KEY = "3fd2be6f0c70a2a598f084ddfb75487c";
const BASE = "https://api.themoviedb.org/3";

export const img = (path: string | null | undefined, size = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : "";

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  vote_average: number;
  vote_count?: number;
  genre_ids?: number[];
  runtime?: number;
  tagline?: string;
  genres?: { id: number; name: string }[];
  videos?: { results: Video[] };
  credits?: { cast: Cast[] };
  similar?: { results: Movie[] };
  imdb_id?: string;
}

export interface Video {
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface Genre {
  id: number;
  name: string;
}

async function get<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(BASE + path);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("language", "en-US");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  return res.json();
}

export interface PagedResult {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

const clean = (r: PagedResult): PagedResult => ({
  ...r,
  results: (r.results || []).filter((m) => m.poster_path && !(m as any).adult),
});

export const getList = async (
  kind: "popular" | "top_rated" | "now_playing" | "upcoming",
  page = 1
) => clean(await get<PagedResult>(`/movie/${kind}`, { page }));

export const getTrending = async (window: "day" | "week" = "week", page = 1) =>
  clean(await get<PagedResult>(`/trending/movie/${window}`, { page }));

export const discover = async (opts: {
  page?: number;
  genre?: number | null;
  sort?: string;
  year?: string;
  minVotes?: number;
}) =>
  clean(
    await get<PagedResult>("/discover/movie", {
      page: opts.page ?? 1,
      sort_by: opts.sort || "popularity.desc",
      include_adult: "false",
      "vote_count.gte": opts.minVotes ?? 50,
      ...(opts.genre ? { with_genres: opts.genre } : {}),
      ...(opts.year ? { primary_release_year: opts.year } : {}),
    })
  );

export const searchMovies = async (query: string, page = 1) =>
  clean(await get<PagedResult>("/search/movie", { query, page, include_adult: "false" }));

export const getGenres = async () => {
  const data = await get<{ genres: Genre[] }>("/genre/movie/list");
  return data.genres;
};

export const getMovie = async (id: number) =>
  get<Movie>(`/movie/${id}`, { append_to_response: "videos,credits,similar" });

export const trailerOf = (m?: Movie | null) => {
  const vids = m?.videos?.results || [];
  return (
    vids.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ||
    vids.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    vids.find((v) => v.site === "YouTube")
  );
};

export interface Server {
  name: string;
  tag: string;
  url: (id: number, imdb?: string) => string;
}

/* Verified-working embed providers, branded with the Khaled name */
export const SERVERS: Server[] = [
  {
    name: "Khaled 4K",
    tag: "4K",
    url: (id) => `https://vidfast.pro/movie/${id}?autoPlay=true&theme=E11D48`,
  },
  {
    name: "Khaled Ultra",
    tag: "1080p",
    url: (id) => `https://player.videasy.net/movie/${id}?color=e11d48`,
  },
  {
    name: "Khaled Prime",
    tag: "1080p",
    url: (id) => `https://vidlink.pro/movie/${id}?autoplay=true&primaryColor=e11d48`,
  },
  {
    name: "Khaled Turbo",
    tag: "HD",
    url: (id) => `https://vidsrc.cc/v2/embed/movie/${id}?autoPlay=true`,
  },
  { name: "Khaled Cloud", tag: "HD", url: (id) => `https://vidsrc.sbs/embed/movie/${id}` },
  { name: "Khaled Backup", tag: "HD", url: (id) => `https://111movies.com/movie/${id}` },
];

/* ---------- TV Shows ---------- */
export interface Show {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  vote_average: number;
  genres?: Genre[];
  tagline?: string;
  number_of_seasons?: number;
  seasons?: { id: number; season_number: number; name: string; episode_count: number }[];
  videos?: { results: Video[] };
  credits?: { cast: Cast[] };
}

export interface Episode {
  id: number;
  name: string;
  episode_number: number;
  season_number: number;
  overview: string;
  still_path: string | null;
  air_date?: string;
  runtime?: number;
  vote_average?: number;
}

export interface PagedShows {
  page: number;
  results: Show[];
  total_pages: number;
}

const cleanShows = (r: PagedShows): PagedShows => ({
  ...r,
  results: (r.results || []).filter((s) => s.poster_path),
});

export const getShowList = async (
  kind: "popular" | "top_rated" | "on_the_air" | "airing_today",
  page = 1
) => cleanShows(await get<PagedShows>(`/tv/${kind}`, { page }));

export const getTrendingShows = async (page = 1) =>
  cleanShows(await get<PagedShows>("/trending/tv/week", { page }));

export const discoverShows = async (opts: { page?: number; genre?: number | null; sort?: string }) =>
  cleanShows(
    await get<PagedShows>("/discover/tv", {
      page: opts.page ?? 1,
      sort_by: opts.sort || "popularity.desc",
      "vote_count.gte": 30,
      ...(opts.genre ? { with_genres: opts.genre } : {}),
    })
  );

export const searchShows = async (query: string, page = 1) =>
  cleanShows(await get<PagedShows>("/search/tv", { query, page }));

export const getShowGenres = async () => {
  const d = await get<{ genres: Genre[] }>("/genre/tv/list");
  return d.genres;
};

export const getShow = async (id: number) =>
  get<Show>(`/tv/${id}`, { append_to_response: "videos,credits" });

export const getSeason = async (id: number, season: number) =>
  get<{ episodes: Episode[] }>(`/tv/${id}/season/${season}`);

export const TV_SERVERS = [
  {
    name: "Khaled 4K",
    tag: "4K",
    url: (id: number, s: number, e: number) =>
      `https://vidfast.pro/tv/${id}/${s}/${e}?autoPlay=true&theme=E11D48`,
  },
  {
    name: "Khaled Ultra",
    tag: "1080p",
    url: (id: number, s: number, e: number) =>
      `https://player.videasy.net/tv/${id}/${s}/${e}?color=e11d48`,
  },
  {
    name: "Khaled Prime",
    tag: "1080p",
    url: (id: number, s: number, e: number) =>
      `https://vidlink.pro/tv/${id}/${s}/${e}?autoplay=true&primaryColor=e11d48`,
  },
  {
    name: "Khaled Turbo",
    tag: "HD",
    url: (id: number, s: number, e: number) => `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`,
  },
  {
    name: "Khaled Cloud",
    tag: "HD",
    url: (id: number, s: number, e: number) => `https://vidsrc.sbs/embed/tv/${id}/${s}/${e}`,
  },
];

/* ---------- Downloads (YTS public API) ---------- */
export interface Torrent {
  url: string;
  hash: string;
  quality: string;
  type: string;
  size: string;
  seeds: number;
  video_codec: string;
}

export interface DownloadInfo {
  title: string;
  torrents: Torrent[];
}

const TRACKERS = [
  "udp://open.demonii.com:1337/announce",
  "udp://tracker.openbittorrent.com:80",
  "udp://tracker.opentrackr.org:1337/announce",
  "udp://torrent.gresille.org:80/announce",
  "udp://p4p.arenabg.com:1337",
  "udp://tracker.leechers-paradise.org:6969",
]
  .map((t) => `&tr=${encodeURIComponent(t)}`)
  .join("");

export const magnetOf = (t: Torrent, title: string) =>
  `magnet:?xt=urn:btih:${t.hash}&dn=${encodeURIComponent(title)}${TRACKERS}`;

export async function getDownloads(imdbId?: string, title?: string): Promise<DownloadInfo | null> {
  const term = imdbId || title;
  if (!term) return null;
  const hosts = ["https://yts.lt", "https://yts.mx"];
  for (const host of hosts) {
    try {
      const res = await fetch(
        `${host}/api/v2/list_movies.json?limit=1&query_term=${encodeURIComponent(term)}`
      );
      if (!res.ok) continue;
      const json = await res.json();
      const movie = json?.data?.movies?.[0];
      if (!movie) return null;
      return { title: movie.title_long || movie.title, torrents: movie.torrents || [] };
    } catch {
      /* try next host */
    }
  }
  return null;
}
