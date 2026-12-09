import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

const config: StorybookConfig = {
  stories: ["../src/components/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "msw-storybook-addon"],
  framework: {
    name: "@storybook/react-vite",
    options: {
      // Keep app-only routing, API proxies and Sentry uploads out of Storybook.
      builder: { viteConfigPath: null },
    },
  },
  staticDirs: ["../public", "./public"],
  viteFinal: async (config) => {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      plugins: [tailwindcss()],
      resolve: {
        alias: {
          "@": fileURLToPath(new URL("../src", import.meta.url)),
        },
      },
      define: {
        "import.meta.env.VITE_API_BASE_URL": "undefined",
      },
    });
  },
};

export default config;
