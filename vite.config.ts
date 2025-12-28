import react from "@vitejs/plugin-react-swc";
import { compress } from "brotli";
import gzipPlugin from "rollup-plugin-gzip";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    rollupOptions: {
      plugins: [
        gzipPlugin({
          customCompression: (content) =>
            compress(
              content instanceof Buffer
                ? content
                : Buffer.from(content as string)
            ) as Buffer,
          fileName: "",
        }),
      ],
    },
  },
  plugins: [react()],
  server: {
    port: 61108,
  },
});
