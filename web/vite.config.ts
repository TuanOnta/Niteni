import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const niteni = "http://127.0.0.1:6483";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Keeps every file separate, so the content security policy can stay strict.
    assetsInlineLimit: 0,
    // These browsers know light-dark(). For older ones it would be rewritten in a
    // way that breaks the dark cloth inside the light theme.
    target: ["chrome123", "firefox128", "safari17.5"],
  },
  server: {
    proxy: {
      "/api": {
        target: niteni,
        changeOrigin: true,
        // The server only answers its own page. While developing, that is us.
        configure: (proxy) => {
          proxy.on("proxyReq", (request) => request.setHeader("origin", niteni));
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test-setup.ts"],
  },
});
