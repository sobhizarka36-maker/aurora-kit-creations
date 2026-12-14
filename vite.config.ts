// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// GitHub Pages build (set by .github/workflows/deploy-pages.yml):
// prerender every route to static HTML under the /aurora-kit-creations/
// subpath. Without the env var nothing changes for Lovable/local dev.
const isGitHubPages = process.env["GITHUB_PAGES"] === "true";

export default defineConfig({
  vite: isGitHubPages ? { base: "/aurora-kit-creations/" } : {},
  // Static prerender needs TanStack Start's own dist/server output;
  // Nitro's Cloudflare layout breaks the prerender preview server.
  ...(isGitHubPages ? { nitro: false as const } : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(isGitHubPages
      ? {
          prerender: {
            enabled: true,
            crawlLinks: true,
            autoStaticPathsDiscovery: true,
            failOnError: true,
          },
        }
      : {}),
  },
});
