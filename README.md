# RAPKHRONIC: The Hip-Hop Source (website v1)

A music-first media outlet site: Articles, Photography, Videos (with Series), Shorts/Reels, Media hub, About, and Contact.
It's a static site built with **Astro**, posts are made through the **Decap CMS** admin at `/admin`, and it hosts **free on Netlify**.

👉 **To go live, read [DEPLOY.md](DEPLOY.md).**

## Run it on a computer
```bash
npm install
npm run dev          # site at http://localhost:4321
npx decap-server     # (second terminal) lets you use http://localhost:4321/admin locally without logging in
npm run build        # production build into dist/
```

## Where things live
| What | Where |
|---|---|
| Articles | `src/content/articles/*.md` |
| Photo galleries | `src/content/photography/*.md` |
| Videos | `src/content/videos/*.md` (field `url` = YouTube/IG/TikTok link, `series` = series title) |
| Series (shows) | `src/content/series/*.md` |
| Shorts / Reels | `src/content/shorts/*.md` |
| Socials, ticker, contact email | `src/data/settings.json` |
| Categories (articles, photos, short platforms) | `src/data/taxonomy.json` (keep in sync with `public/admin/config.yml`) |
| Admin config | `public/admin/config.yml` |
| Uploaded images | `public/images/uploads/` |
| Logo | New "Crest" logo: public/brand/*.svg (horizontal, stacked, emblem); favicons in public/favicon*. Old logo kept in brand/ and public/images/rapkhronic-logo*.png (unused) |
| Styles / colors | `src/styles/global.css` (`--red`, `--chrome`, fonts) |

Sample images are Picsum (Unsplash-licensed) photos with a duotone treatment, stamped "SAMPLE IMAGE". Replace them with real photos.
