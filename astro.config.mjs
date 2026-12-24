// @ts-check
import { defineConfig } from 'astro/config';

// TODO after deploy: change `site` to your live URL (e.g. https://rapkhronic.netlify.app)
export default defineConfig({
  site: 'https://rapkhronic.netlify.app',
  trailingSlash: 'ignore',
  redirects: {
    '/videos/series/loe-shimmy-studio-sessions': '/videos/series/studio-sessions-and-vlogs/',
  },
});
