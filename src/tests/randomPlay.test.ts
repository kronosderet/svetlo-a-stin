/**
 * Náhodný hráč (nález KS-24 z recenze celé hry): každou část každé komnaty nejdřív zkouší, co ho napadne (tahy,
 * i nesmyslné, Zpět, nápovědy, pauzy), pak ji dohraje jen podle ukázky kroku a nakonec si hraje dál ve volné hře.
 * Hlídá pád, uvíznutí, ukázku kroku, která vezme pečeť a nic neřekne, klesající tahy, výsledek zapsaný
 * dvakrát a tah započítaný po dohrání. Na rozdíl od stepHintPlaythrough.test.ts nezačíná z předem
 * vymyšlené chyby, takže najde i stavy, na které nikdo nepomyslel (tak zůstal schovaný cíl IV-5, KS-02).
 * Hráč je v playRoom.ts, hraje komnaty z LEVELS, takže nové projde sám.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ACTS, instantiate, partsOf } from '../content/levels';
import { seeded } from '../core/random';
import { wander } from './playRoom';

/** Kolik náhodných hráčů projde každou komnatu (celkem asi 5 s). */
const SEEDS = 24;
/** Patro trvá do dvou sekund; rezerva je pro počítač, na kterém běží víc věcí najednou. */
const TIMEOUT_MS = 60_000;

beforeAll(() => {
  vi.useFakeTimers();
});
afterAll(() => {
  vi.useRealTimers();
});

describe('náhodný hráč', () => {
  for (const act of ACTS) {
    it(`patro ${act.numeral}: každá komnata jde dohrát z čehokoli a po dohrání se nic nepočítá`, () => {
      for (const level of act.levels) {
        for (let s = 0; s < SEEDS; s++) {
          partsOf(instantiate(level, seeded(40_000 + s))).forEach((part, k) => {
            const where = `${level.id} ${part.title} (část ${k + 1}, semínko ${s})`;
            const r = wander(part, 50_000 + 100 * s + k, where);
            expect(r.solved, `${where}: výsledek má přijít právě jednou`).toBe(1);
            expect(r.after, `${where}: volná hra změnila výsledek`).toBe(r.result);
            expect(r.game.result!.moves, where).toBeGreaterThanOrEqual(r.game.result!.par === 0 ? 0 : 1);
          });
        }
      }
    }, TIMEOUT_MS);
  }
});
