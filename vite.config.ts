import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages project site: https://amwolves77.github.io/brilliant-brain-minimal/
export default defineConfig({
  base: "/sofies-toolkit/",
  plugins: [react()],
  test: { environment: "node", include: ["src/**/*.test.ts"] },
} as any);
