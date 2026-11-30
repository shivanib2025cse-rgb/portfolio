# Shivani B — Personal Portfolio

Built with **React**, **Vite**, **Tailwind CSS**, and **Framer Motion**.

## Local Development

```bash
npm install
npm run dev
```

Place your resume PDF at `public/resume.pdf` so the **Download Resume** button serves your file directly.
Edit all content (bio, skills, papers, projects, awards, links) in `src/data/data.js`.

## Deployment

### Vercel
1. Push this folder to a GitHub repository.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the defaults (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist`) and deploy.

### GitHub Pages
1. In `vite.config.js`, set `base: "/<your-repo-name>/"`.
2. Update `homepage` or run:
   ```bash
   npm run build
   npm run deploy
   ```
   (Or enable GitHub Actions / Pages from the `gh-pages` branch.)
