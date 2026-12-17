import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // build demo guna path relatif supaya boleh dihos di mana-mana folder
  base: mode === "demo" ? "./" : "/",
}));
