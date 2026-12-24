// @ts-check
import { defineConfig } from 'astro/config';

// Live URL (custom domain on Netlify)
export default defineConfig({
  site: 'https://rapkhronic.com',
  trailingSlash: 'ignore',
  redirects: {
    '/videos/series/loe-shimmy-studio-sessions': '/videos/series/studio-vlogs/',
    // Old series slugs retired when the catalog was reorganized to match the YouTube playlists
    '/videos/series/studio-cookups': '/videos/series/studio-vlogs/',
    '/videos/series/studio-sessions-and-vlogs': '/videos/series/studio-vlogs/',
    '/videos/series/the-producers-cut': '/videos/series/docu-series/',
    '/videos/series/story-behind-the-artist': '/videos/series/docu-series/',
  },
});
