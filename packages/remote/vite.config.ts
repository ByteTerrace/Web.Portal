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
      filename: "remoteEntry.js",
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
  server: {
    origin: "http://localhost:61101",
    strictPort: true,
  },
}));
