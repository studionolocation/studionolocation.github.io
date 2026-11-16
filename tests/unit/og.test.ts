import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

describe('immagini generate per condivisione e icone', () => {
  it('public/og.jpg esiste ed è 1200×630', async () => {
    expect(existsSync('public/og.jpg')).toBe(true);
    const m = await sharp('public/og.jpg').metadata();
    expect([m.width, m.height, m.format]).toEqual([1200, 630, 'jpeg']);
  });

  it('app/apple-icon.png esiste ed è 180×180, opaca', async () => {
    expect(existsSync('app/apple-icon.png')).toBe(true);
    const m = await sharp('app/apple-icon.png').metadata();
    expect([m.width, m.height, m.format, m.hasAlpha]).toEqual([180, 180, 'png', false]);
  });
});
