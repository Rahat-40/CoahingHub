import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.SITE_URL || 'https://coachinghub.com',
  output: 'static',
  trailingSlash: 'ignore',
  i18n: { defaultLocale: 'en', locales: ['en', 'bn'], routing: { prefixDefaultLocale: false } },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', bn: 'bn' } },
      // legal pages stay noindex until reviewed (06 §6.5)
      filter: (p) => !/\/(privacy|terms|404)\/?$/.test(p),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
