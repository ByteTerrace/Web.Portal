import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(() => ({
  build: {
    target: "esnext",
  },
  plugins: [
    react(),
    federation({
      exposes: {},
      filename: "host-entry.js",
      name: "host",
      shared: [
        "@azure/identity",
        "@azure/msal-browser",
        "@azure/msal-react",
        "@reduxjs/toolkit",
        "@uidotdev/usehooks",
        "react",
        "react-dom",
        "react-redux",
        "rxjs",
      ],
    }),
  ],
  preview: {
    origin: "http://localhost:61100",
    port: 61100,
    strictPort: true,
  },
  server: {
    origin: "http://localhost:61100",
    port: 61100,
    strictPort: true,
  },
}));
