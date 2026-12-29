/**
 * Co chybí v anglickém slovníku: vypíše texty bez překladu a klíče, které už hra nepoužívá.
 * Spouští se z kořene repozitáře: npm run i18n. Totéž hlídá test src/i18n/dictionary.test.ts.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EN } from '../src/i18n/en/index.ts';
import { CZECH_ONLY, scan, scanned } from '../src/i18n/scan.ts';

const root = join(fileURLToPath(import.meta.url), '../..');
const files = readdirSync(join(root, 'src'), { recursive: true })
  .map((f) => `src/${f.replaceAll('\\', '/')}`)
  .filter(scanned)
  .sort();
const used = new Set();
for (const file of files) {
  const { keys, loose } = scan(file, readFileSync(join(root, file), 'utf8'));
  keys.forEach((k) => used.add(k));
  const lost = [...new Set(keys)].filter((k) => !Object.hasOwn(EN, k));
  for (const k of lost) console.log(`${file}: chybí překlad: ${JSON.stringify(k)}`);
  for (const k of loose) if (!CZECH_ONLY.has(k)) console.log(`${file}: text mimo tr(): ${JSON.stringify(k)}`);
}
for (const k of Object.keys(EN)) if (!used.has(k)) console.log(`nepoužitý překlad: ${JSON.stringify(k)}`);
console.log(`Textů ve hře: ${used.size}, překladů: ${Object.keys(EN).length}`);
