# Neebesuka

Small **smoke-free day tracker** that runs entirely in the browser: start date, live day count, reset, multiple people (with two sample profiles you can edit in code), and short health-timeline trivia. Data is stored with `localStorage` (no server database).

Stack: **Svelte 5 + Vite + TypeScript** — fast dev, tiny production bundle, easy to tweak.

## Local development

```bash
npm install
npm run dev
```

## Deploy to GitHub (`neebesuka` repository)

1. Create a new empty repository on GitHub named **`neebesuka`** (under your account).
2. From this folder:

   ```bash
   git init
   git add .
   git commit -m "Initial Neebesuka smoke-free tracker"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/neebesuka.git
   git push -u origin main
   ```

3. In the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions** (use the included workflow).

The site will be published at `https://YOUR_USERNAME.github.io/neebesuka/`. The Vite config uses `base: './'` so assets load correctly under that path.

### Custom domain (optional)

In **Pages** settings, add your domain and follow GitHub’s DNS instructions. Keep `base: './'` unless you switch to an absolute root URL.

## Other free hosts

- **Cloudflare Pages / Netlify**: connect the repo or drag-and-drop the `dist` folder after `npm run build`.
- **`npm run build`** output is in `dist/`.

## Customize default people

Edit `src/lib/seed.ts` — duplicate the objects in the array to pre-seed more names.

## Disclaimer

Timeline text is simplified public-health information and **not medical advice**. Consult a clinician for cravings, medications, or withdrawal concerns.
