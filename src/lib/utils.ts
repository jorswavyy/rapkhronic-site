import { getCollection, type CollectionEntry } from 'astro:content';

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

type Coll = 'articles' | 'photography' | 'videos' | 'shorts';

export async function getSorted<C extends Coll>(c: C): Promise<CollectionEntry<C>[]> {
  const items = (await getCollection(c, ({ data }: any) => import.meta.env.DEV || !data.draft)) as CollectionEntry<C>[];
  return items.sort((a: any, b: any) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Pull a YouTube video ID out of any YouTube URL (watch, youtu.be, shorts, embed) or a bare ID. */
export function youtubeId(input?: string): string | null {
  if (!input) return null;
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export type EmbedInfo = { kind: 'youtube' | 'instagram' | 'tiktok'; src: string; thumb?: string; vertical: boolean };

/** Turn a pasted YouTube / Instagram / TikTok link into an embeddable player URL. */
export function embedInfo(url?: string): EmbedInfo | null {
  if (!url) return null;
  const u = url.trim();
  const yt = youtubeId(u);
  if (yt) return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, vertical: /\/shorts\//.test(u) };
  const ig = u.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/);
  if (ig) return { kind: 'instagram', src: `https://www.instagram.com/${ig[1] === 'p' ? 'p' : 'reel'}/${ig[2]}/embed`, vertical: true };
  const tt = u.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (tt) return { kind: 'tiktok', src: `https://www.tiktok.com/embed/v2/${tt[1]}`, vertical: true };
  return null;
}

export function readingTime(body = '') {
  return Math.max(1, Math.round(body.split(/\s+/).length / 230));
}

export async function getSeries() {
  const all = await getCollection('series');
  return all.sort((a, b) => a.data.order - b.data.order);
}


/**
 * Curated front-page "Latest Episodes" showcase (also leads the Media page).
 * A deliberate mix across RapKhronic's lanes: Beat Breakdowns (VinceMadeTheBeat,
 * PepperJack Zoe, 808Marv), Docu-Series (SouljaRilla), and Behind The Scenes (NoCap & Loe Shimmy BTS).
 * The first slug is the big spotlight.
 */
export const curatedEpisodeIds = [
  'inside-the-beat-get-away-by-loe-shimmy-x-kodak-black-ft-ss2OiC7Nt-k',
  'inside-the-beat-what-a-time-to-be-alive-by-fcg-heem-ft-WfZHif5meCk',
  'inside-the-beat-lost-by-its-hab-breakdwon-ft-808-marv-Ztvpfk1_-uw',
  'souljarilla-story-behind-the-artist-MiLs7mynpGA',
  'nocap-and-loe-shimmy-easter-pink-video-shoot-bts-naVrCQbRqKA',
];

/**
 * Returns the curated showcase videos in order, filled from the newest remaining
 * videos only if a curated slug is missing.
 */
export function curatedShowcase<T extends { id: string; data: { featured?: boolean } }>(videos: T[], count = 5): T[] {
  const picked = curatedEpisodeIds
    .map((id) => videos.find((v) => v.id.toLowerCase() === id.toLowerCase()))
    .filter((v): v is T => Boolean(v));
  if (picked[0]?.id.toLowerCase() !== curatedEpisodeIds[0].toLowerCase()) {
    // Spotlight missing: fall back to the featured video for the first slot.
    const feat = videos.find((v) => v.data.featured);
    if (feat && !picked.includes(feat)) picked.unshift(feat);
  }
  for (const v of videos) {
    if (picked.length >= count) break;
    if (!picked.includes(v)) picked.push(v);
  }
  return picked.slice(0, count);
}
