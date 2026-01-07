import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { dependencies } from "./package.json";

export default defineConfig(() => ({
  build: {
    target: "esnext",
  },
  plugins: [
    federation({
      exposes: {},
      filename: "remoteEntry.js",
      name: "host",
      remotes: {
        remote: {
          entry: "http://localhost:61101/remoteEntry.js",
          entryGlobalName: "remote",
          name: "remote",
          shareScope: "default",
          type: "module",
        },
      },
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
