// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // English is unprefixed (/about), other locales are prefixed (/de/about).
  i18n: {
    defaultLocale: "en",
    locales: ["en", "de", "tr"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  // Fonts are downloaded at build time and served from our own output (D13).
  fonts: [
    {
      name: "Inter",
      cssVariable: "--font-inter",
      provider: fontProviders.fontsource(),
      weights: [400, 500, 600, 700],
      styles: ["normal"],
      // latin-ext covers Turkish and German characters.
      subsets: ["latin", "latin-ext"],
      fallbacks: ["sans-serif"],
    },
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      provider: fontProviders.fontsource(),
      weights: [400, 500],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
      fallbacks: ["monospace"],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
