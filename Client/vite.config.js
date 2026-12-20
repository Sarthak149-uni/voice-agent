import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (mode === "production") {
    const missing = ["VITE_SERVER_URL", "VITE_FIREBASE_API_KEY"]
      .filter((key) => !env[key]?.trim());
    if (missing.length) {
      throw new Error(`Missing required production environment variables: ${missing.join(", ")}`);
    }
  }

  return {
    plugins: [react(), tailwindcss()],
  };
});
