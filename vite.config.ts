import { defineConfig, loadEnv } from "vite";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const port = process.env.PORT ?? env.PORT ?? "3001";
  return {
    root: "client",
    envDir: process.cwd(),
    server: { proxy: { "/api": `http://127.0.0.1:${port}` } },
    build: { outDir: "../dist", emptyOutDir: true },
  };
});
