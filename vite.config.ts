import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import viteCompression from "vite-plugin-compression";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // Base relativa apenas quando empacotando para Electron (file://).
  // Deploy web da Lovable continua servindo em "/". No GitHub usa /VACATIO-APP/
  base: process.env.VITE_BASE_URL || (process.env.ELECTRON_BUILD === "1" ? "./" : "/"),
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    // @vitejs/plugin-legacy removido: alvos suportados (Capacitor Android
    // WebView atual + Chrome/Safari/Firefox modernos) já entendem ES2020.
    // O plugin gerava um segundo build + polyfills (~40–60 KB no bundle
    // inicial) que ninguém usava. Se algum dia precisar suportar navegador
    // antigo, reintroduza aqui.
    // Pre-compressao desligada por padrao: Vercel e GitHub Pages ja comprimem
    // na borda e ignoram os .gz/.br do dist. Gerar os dois, com brotli
    // qualidade 11 sobre bundle de varios MB, so alongava build e deploy.
    // Para host estatico que sirva arquivo pre-comprimido, use PRECOMPRESS=1.
    process.env.PRECOMPRESS === "1" && mode !== "development" && viteCompression({
      algorithm: "gzip",
      ext: ".gz",
      threshold: 1024,
      deleteOriginFile: false,
    }),
    process.env.PRECOMPRESS === "1" && mode !== "development" && viteCompression({
      algorithm: "brotliCompress",
      ext: ".br",
      threshold: 1024,
      deleteOriginFile: false,
      compressionOptions: { params: { [/* zlib.constants.BROTLI_PARAM_QUALITY */ 1]: 11 } },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom"],
  },
  build: {
    // Nao gastar tempo comprimindo so para o relatorio de tamanhos.
    reportCompressedSize: false,
    // Split heavy vendors so initial route doesn't ship them.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("framer-motion")) return "motion";
          if (id.includes("reactflow") || id.includes("@xyflow")) return "flow";
          if (id.includes("jspdf") || id.includes("react-pdf") || id.includes("pdfjs-dist")) return "pdf";
          if (id.includes("tesseract.js")) return "ocr";
          if (id.includes("@tanstack/react-virtual")) return "virtual";
          if (id.includes("recharts") || id.includes("d3-")) return "charts";
          if (id.includes("@nivo")) return "nivo-charts";
          if (id.includes("dexie")) return "dexie";
          if (id.includes("fuse.js")) return "search";
          if (id.includes("lucide-react")) return "icons";
          if (id.includes("@aws-sdk")) return "aws-s3";
          if (id.includes("@supabase")) return "supabase";
          if (id.includes("@radix-ui")) return "radix";
          if (id.includes("@dnd-kit")) return "dnd-kit";
          if (id.includes("@tanstack/react-query")) return "query";
          if (id.includes("@capacitor-community/sqlite")) return "sqlite";
        },
      },
    },
  },
}));

