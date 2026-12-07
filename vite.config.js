import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// For GitHub Pages project repo (https://<user>.github.io/<repo>/),
// set base to "/<repo>/" or pass --base=/<repo>/ during build.
// For Vercel or custom domain, keep base: "/".
export default defineConfig({
  plugins: [react()],
  base: "/portfolio/",
});
