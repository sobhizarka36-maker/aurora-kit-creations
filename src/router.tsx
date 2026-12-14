import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    // On GitHub Pages the app lives under /aurora-kit-creations/ (Vite base);
    // locally and on Lovable BASE_URL is "/" so no basepath is set.
    ...(import.meta.env.BASE_URL !== "/"
      ? { basepath: import.meta.env.BASE_URL.replace(/\/$/, "") }
      : {}),
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
