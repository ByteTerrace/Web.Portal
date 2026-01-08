import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { dependencies } from "./package.json";

export default defineConfig(({ mode }) => ({
  build: {
    target: "esnext",
  },
  base: "./",
  plugins: [
    federation({
      exposes: {
        "./remote-app": "./src/App.tsx",
      },
      filename: "remote-entry.js",
      manifest: true,
      name: "remote",
      remotes: {},
      shared: {
        react: {
          requiredVersion: dependencies.react,
          singleton: true,
        },
        "react-dom": {
          requiredVersion: dependencies["react-dom"],
          singleton: true,
        },
      },
    }),
    react(),
  ],
  preview: {
    origin: "http://localhost:61101",
    port: 61101,
    strictPort: true,
  },
  server: {
    origin: "http://localhost:61101",
    port: 61101,
    strictPort: true,
  },
}));
