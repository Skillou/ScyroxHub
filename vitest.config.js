import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  define: { __APP_VERSION__: JSON.stringify("0.0.0-test") },
  test: {
    coverage: { include: ["src/**/*.js"], reporter: ["text-summary", "html"] },
    include: ["tests/**/*.test.js"],
    environment: "node",
  },
});
