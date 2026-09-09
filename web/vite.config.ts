import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // Listen on the LAN so a phone on the same wifi can open it.
    host: true,
    port: 5173,
  },
});
