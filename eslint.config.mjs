import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // App Router: la cartella pages non esiste.
      '@next/next/no-html-link-for-pages': 'off',
      // Le immagini passano da <picture> con varianti generate in build (spec §2.7), non da next/image.
      '@next/next/no-img-element': 'off',
      // App Router: <head> nel documento radice è il modo previsto; la regola riguarda next/head del Pages Router.
      '@next/next/no-head-element': 'off',
    },
  },
  globalIgnores([
    '.next/**', 'out/**', 'out-e2e/**', 'node_modules/**', 'public/**', 'docs/**',
    'playwright-report/**', 'test-results/**', 'next-env.d.ts',
  ]),
]);
