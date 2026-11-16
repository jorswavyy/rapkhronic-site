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
