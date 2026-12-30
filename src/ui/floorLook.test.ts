/**
 * Vzhled pater (floorLook.ts): každé patro hry má svůj a žádná zeď není o tolik světlejší nebo tmavší než zeď
 * Předsíně, aby se na ní změnil kontrast textu a obrysu zhasnutého krystalu.
 */
import { describe, expect, it } from 'vitest';
import { ACTS } from '../content/levels';
import { FLOOR_LOOK } from './floorLook';

/** Relativní jas barvy podle WCAG. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

describe('vzhled pater', () => {
  it('každé patro má vlastní zeď a pilíř', () => {
    const looks = ACTS.map((a) => FLOOR_LOOK[a.numeral]);
    expect(looks.every(Boolean)).toBe(true);
    expect(new Set(looks.map((l) => l.wall)).size).toBe(ACTS.length);
    expect(new Set(looks.map((l) => l.pillar)).size).toBe(ACTS.length);
  });

  it('obrys zhasnutého krystalu má na každé zdi aspoň 3 : 1 a tlumený text 4,5 : 1', () => {
    for (const [numeral, { wall }] of Object.entries(FLOOR_LOOK)) {
      expect(contrast(luminance('#948aa8'), luminance(wall)), numeral).toBeGreaterThanOrEqual(3);
      expect(contrast(luminance('#dfd1b7'), luminance(wall)), numeral).toBeGreaterThanOrEqual(4.5);
    }
  });
});
