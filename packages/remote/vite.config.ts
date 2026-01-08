import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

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
      shared: [
        "@azure/identity",
        "@azure/msal-browser",
        "@azure/msal-react",
        "react",
        "react-dom",
      ],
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
