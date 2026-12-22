import { defineConfig } from 'vite'

export default defineConfig({
  base: './', // GitHub Pages'te alt klasörde de çalışsın diye göreli yol
  server: { fs: { allow: ['..'] } }, // ../sql dosyalarını okuyabilmek için
})
