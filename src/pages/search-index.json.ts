import type { APIRoute } from 'astro';
import { getSorted, fmtDate } from '../lib/utils';

// Build-time search index: every published Story, News piece, Photo Essay, Video and Short.
// Served at /search-index.json and fetched lazily by the header search overlay and /search/.

/** Strip markdown / HTML down to clean, searchable plain text. */
function plain(md = ''): string {
  return md
    .replace(/^---[\s\S]*?---/, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/[#>*_`~|]+/g, ' ')
    .replace(/\\#/g, '#')
    .replace(/\s+/g, ' ')
    .trim();
}

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') : s);
const iso = (d: Date) => d.toISOString().slice(0, 10);

export const GET: APIRoute = async () => {
  const [articles, galleries, videos, shorts] = await Promise.all([
    getSorted('articles'),
    getSorted('photography'),
    getSorted('videos'),
    getSorted('shorts'),
  ]);

  const magazine = articles.filter((a) => a.data.category !== 'News');
  const cover = magazine.find((a) => a.data.featured) ?? magazine.find((a) => /cover story/i.test(a.data.title));

  const items: Record<string, unknown>[] = [];

  for (const a of articles) {
    const d = a.data;
    const isNews = d.category === 'News';
    let badge = 'NEWS';
    if (!isNews) {
      if (a === cover) badge = 'COVER STORY';
      else if (/interview/i.test(d.category)) badge = 'INTERVIEW';
      else if (/review/i.test(d.category)) badge = 'REVIEW';
      else if (/^features?$/i.test(d.category)) badge = 'FEATURE';
      else badge = d.category.toUpperCase();
    }
    items.push({
      title: d.title,
      excerpt: d.excerpt,
      badge,
      group: isNews ? 'news' : 'stories',
      date: iso(d.date),
      dateLabel: fmtDate(d.date),
      url: `/articles/${a.id}/`,
      image: d.image,
      keywords: clip([d.category, d.author, ...d.tags, d.imageLabel ?? '', d.imageCaption ?? '', plain(a.body)].filter(Boolean).join(' '), 1800),
    });
  }

  for (const g of galleries) {
    const d = g.data;
    const photoText = d.photos.flatMap((p) => [p.label ?? '', p.caption ?? '']).filter(Boolean).join(' ');
    items.push({
      title: d.title,
      excerpt: d.excerpt ?? '',
      badge: 'THROUGH THE LENS',
      group: 'photos',
      date: iso(d.date),
      dateLabel: fmtDate(d.date),
      url: `/photography/${g.id}/`,
      image: d.cover,
      meta: [d.venue, d.city].filter(Boolean).join(', '),
      keywords: clip([d.category, d.venue ?? '', d.city ?? '', d.photographer, photoText, plain(g.body)].filter(Boolean).join(' '), 1800),
    });
  }

  for (const v of videos) {
    const d = v.data;
    items.push({
      title: d.title,
      excerpt: d.excerpt ?? '',
      badge: 'VIDEO',
      group: 'media',
      date: iso(d.date),
      dateLabel: fmtDate(d.date),
      url: `/videos/${v.id}/`,
      image: d.thumbnail ?? '',
      meta: d.series ?? '',
      keywords: clip([d.series ?? '', plain(v.body)].filter(Boolean).join(' '), 900),
    });
  }

  for (const s of shorts) {
    const d = s.data;
    items.push({
      title: d.title,
      excerpt: d.caption ?? '',
      badge: 'SHORT',
      group: 'media',
      date: iso(d.date),
      dateLabel: fmtDate(d.date),
      url: `/shorts/${s.id}/`,
      image: d.thumbnail ?? '',
      meta: d.platform,
      keywords: clip([d.platform, plain(s.body)].filter(Boolean).join(' '), 600),
    });
  }

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
