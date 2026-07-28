import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const requestedBase = process.env.GITHUB_PAGES_BASE_PATH ?? "/";
const base = requestedBase.endsWith("/")
  ? requestedBase
  : `${requestedBase}/`;

export default defineConfig({
  root: "github-pages",
  base,
  publicDir: "../public",
  plugins: [react()],
  build: {
    outDir: "../out",
    emptyOutDir: true,
  },
});
