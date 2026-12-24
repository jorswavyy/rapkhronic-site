// @ts-check
import { defineConfig } from 'astro/config';

// Live URL (custom domain on Netlify)
export default defineConfig({
  site: 'https://rapkhronic.com',
  trailingSlash: 'ignore',
  redirects: {
    '/videos/series/loe-shimmy-studio-sessions': '/videos/series/studio-sessions-and-vlogs/',
  },
});
