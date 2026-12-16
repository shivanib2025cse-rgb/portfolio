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

The site is hosted on **GitHub Pages** and deploys automatically.

- Live site: https://shivanib2025cse-rgb.github.io/portfolio/
- Every push to `main` runs the **Deploy** workflow (`.github/workflows/deploy.yml`), which builds the site and publishes `dist`.
- GitHub setting: **Settings → Pages → Source: GitHub Actions**.
- `vite.config.js` must keep `base: "/portfolio/"`, or the deployed page loads blank.

To update the site, commit and push to `main`, then wait for the green tick in the **Actions** tab (about a minute).

## License

[MIT](LICENSE), except `public/lily.html`, which is not covered by this license.
