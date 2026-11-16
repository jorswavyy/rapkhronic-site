# Put RapKhronic online for FREE (and turn on the admin login)

**Cost: $0.** You'll use GitHub (stores the site's files) and Netlify (hosts the website). Both have free plans.
After setup, you post everything from **yoursite.com/admin**. No coding needed.

## Accounts you need (both free)
1. **GitHub**: https://github.com/signup (your login for the admin panel)
2. **Netlify**: https://app.netlify.com/signup (choose "Sign up with GitHub")

---

## Step 1: Put the project on GitHub
1. On GitHub, click **New repository**, name it `rapkhronic-site`, and set it to **Public** or **Private**. Don't add a README.
2. Upload this folder: from a computer with git, run
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/rapkhronic-site.git
   git push -u origin main
   ```
   (Or drag and drop the files on GitHub with "uploading an existing file". Skip `node_modules`, `dist` and `screenshots`.)

## Step 2: Host it on Netlify
1. In Netlify, go to **Add new project → Import an existing project → GitHub**, then pick `rapkhronic-site`.
2. Netlify reads `netlify.toml` automatically (build command `npm run build`, publish folder `dist`). Click **Deploy**.
3. About a minute later you get a free address like `https://something.netlify.app`. Under **Domain management** you can rename it, for example `rapkhronic.netlify.app`. You can add a custom domain like rapkhronic.com later; the domain itself costs about $10–15 a year, and hosting stays free.

## Step 3: Turn on the admin login (GitHub login, recommended)
1. **Create a GitHub OAuth App:** GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**
   - Application name: `RapKhronic Admin`
   - Homepage URL: your Netlify address (for example `https://rapkhronic.netlify.app`)
   - Authorization callback URL: **`https://api.netlify.com/auth/done`**
   - Click Register, then **Generate a new client secret**. Keep the Client ID and Secret open.
2. **Connect it in Netlify:** open your project → **Project configuration → Access & security → OAuth → Install provider → GitHub**, then paste the Client ID and Secret.
3. **Point the admin at your repo:** edit `public/admin/config.yml` and change
   `repo: YOUR-GITHUB-USERNAME/rapkhronic-site` to your real GitHub username. Also update `site_url` and `display_url`, plus `site` in `astro.config.mjs`. Commit the change, and Netlify redeploys automatically.
4. Go to `https://YOUR-SITE.netlify.app/admin`, click **Login with GitHub**, and you're in.

> Anyone who should post needs a GitHub account, added to the repo as a collaborator (repo → Settings → Collaborators).

### Option B: email and password logins (no GitHub needed for editors)
Use Netlify Identity + Git Gateway. Note that Netlify has *frozen* Git Gateway: it still works, but it gets no new features.
1. In `public/admin/config.yml`, swap the backend to `name: git-gateway` (see the comments in the file).
2. Add `<script src="https://identity.netlify.com/v1/netlify-identity-widget.js"></script>` to `public/admin/index.html` above the Decap script.
3. In Netlify, enable **Identity**, set registration to **Invite only**, enable **Git Gateway**, and invite your email.

## Step 4: Forms (newsletter + contact)
These work automatically on Netlify (free plan: 100 submissions a month). See them under **Forms** in Netlify, and add an email notification there so each submission lands in your inbox. For a real mailing list later, you can connect Mailchimp, Beehiiv, Kit and so on.

---

## How posting works
1. Go to `/admin` and pick a section: **Articles, Photo Galleries, Videos, Series, Shorts & Reels, Site Settings**.
2. Click **New**, fill it in, and click **Publish**.
3. The admin saves the post to GitHub, Netlify rebuilds, and the post is live in about a minute.

- **Videos / Shorts:** paste a YouTube, Instagram Reel or TikTok link and it embeds automatically. For TikTok, use the full link that contains `/video/123…`. Short `vm.tiktok.com` links won't embed.
- **Series:** create a show once under 📺 Series (for example "Studio Cookups"), then pick it on each video. Each series gets its own page at `/videos/series/<name>`.
- **Social links, the breaking-news ticker and the contact email** are under ⚙️ Site Settings.
- **Sample content:** every placeholder post has "Sample" in the title and the *Sample* switch turned on. In the admin, use **Filter by → Samples** to find them and delete them as your real posts go up.
