import { describe, expect, it } from 'vitest';
import config from '@/next.config';

describe('next.config', () => {
  it('esporta il sito in statico, con barra finale e senza ottimizzazione runtime delle immagini', () => {
    expect(config.output).toBe('export');
    expect(config.trailingSlash).toBe(true);
    expect(config.images?.unoptimized).toBe(true);
  });
});
