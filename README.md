# Shivani B — Personal Portfolio

Built with **React**, **Vite**, **Tailwind CSS**, and **Framer Motion**.

## Local Development

```bash
npm install
npm run dev
```

To show a **Download Resume** button, add your resume at `public/resume.pdf` and set `resumeUrl` in `src/data/data.js`.
Edit all content (bio, skills, projects, awards, links) in `src/data/data.js`.

## Deployment

### Vercel
1. Push this folder to a GitHub repository.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the defaults (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist`) and deploy.

### GitHub Pages
```bash
npm run deploy
```
This builds with the correct `/portfolio/` base path and publishes `dist` to the `gh-pages` branch.
Then on GitHub: **Settings → Pages → Source: `gh-pages` branch**. Site URL: https://shivanib2025cse-rgb.github.io/portfolio/
