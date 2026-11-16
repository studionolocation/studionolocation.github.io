import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./', import.meta.url)) } },
  // Fuso dello studio: i test del cambio d'ora e della mezzanotte non devono dipendere dalla macchina.
  test: { environment: 'node', include: ['tests/unit/**/*.test.ts'], env: { TZ: 'Europe/Rome' } },
});
