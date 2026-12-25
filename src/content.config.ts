import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const common = {
  title: z.string(),
  date: z.coerce.date(),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  sample: z.boolean().default(false), // true = placeholder content, delete or uncheck when real
};

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    ...common,
    category: z.string(),
    author: z.string().default('RapKhronic Staff'),
    excerpt: z.string(),
    image: z.string(),
    imageCaption: z.string().optional(),
    imageLabel: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

const photography = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/photography' }),
  schema: z.object({
    ...common,
    category: z.string(),
    venue: z.string().optional(),
    city: z.string().optional(),
    photographer: z.string().default('RapKhronic'),
    cover: z.string(),
    excerpt: z.string().optional(),
    photos: z
      .array(z.object({ image: z.string(), label: z.string().optional(), caption: z.string().optional() }))
      .default([]),
  }),
});

const videos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/videos' }),
  schema: z.object({
    ...common,
    series: z.string().optional(), // title of an entry in the Series collection; empty = general video
    url: z.string().optional(), // paste a YouTube, Instagram or TikTok link
    thumbnail: z.string().optional(),
    duration: z.string().optional(),
    excerpt: z.string().optional(),
  }),
});

const shorts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/shorts' }),
  schema: z.object({
    ...common,
    platform: z.string(),
    url: z.string().optional(), // YouTube Shorts / Instagram Reel / TikTok link
    thumbnail: z.string().optional(),
    caption: z.string().optional(),
  }),
});

const series = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/series' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    status: z.enum(['ongoing', 'archive']).default('ongoing'),
    cover: z.string().optional(),
    order: z.number().default(99),
    sample: z.boolean().default(false),
  }),
});

export const collections = { articles, photography, videos, shorts, series };
