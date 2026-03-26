import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const port = parseInt(process.env.PORT || "3000");

export default defineConfig({
  base: "/",
  plugins: [react()],
  build: {
    outDir: "dist/public",
    emptyOutDir: true,
  },
  server: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
