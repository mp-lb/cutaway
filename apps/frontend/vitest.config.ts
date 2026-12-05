import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import reactConfig from "@mp-lb/fssstack-testing/vitest/react";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
  reactConfig,
  defineConfig({
    plugins: [react()],
    test: { setupFiles: ["@mp-lb/fssstack-testing/setup/react"] },
    resolve: {
      alias: {
        "@": resolve(import.meta.dirname, "./src"),
      },
    },
  }),
);
