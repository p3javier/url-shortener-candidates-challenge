import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  envDir: "../..",
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  ssr: {
    // Bundle our workspace engine into the server build so it ships as one unit.
    noExternal: ["@url-shortener/engine"],
    // Keep Prisma external: it ships a native query engine that must not be
    // bundled by Vite (otherwise the engine binary can't be resolved at runtime).
    external: ["@prisma/client"],
  },
  optimizeDeps: {
    include: ["@url-shortener/engine"],
  },
});
