/**
 * Obsluha událostí Přílivu v komnatě: páky (posuny, ±1, převrácení), tip na kotouči s přitékajícími
 * jedničkami (II-13), chybné potvrzení dělení a splněné zkoušky → zvuk, prach na okraji řady,
 * replika Echa a hlášení čtečce. Hlášky, které se dají otestovat bez rozhraní, jsou exportované.
 */
import { divisorOf, halvings, taskStart, type TideConfig, type TideEvent, type TideOp, type TideState } from '../../../core/puzzles/tide';
import * as sound from '../../../audio/sound';
import { onesWords } from '../../../game/words/stepWords';
import { plural } from '../../../game/words/text';
import { sayComplete, type LevelCtx, type SaidFlags } from './context';
import { tr } from '../../../i18n';

/**
 * Hlášení po splněné zkoušce. Kolo s vlastním nápisem (÷ 8, −3) cíl záměrně skrývá, a tak ho
 * neprozradí ani čtečka: „Na krystalech je 50, kolo žádá ÷ 8.“ (H-II-08).
 */
export function tideStepAnnounce(cfg: TideConfig, state: TideState): string {
  const upcoming = cfg.tasks[state.step];
  if (!upcoming || state.complete) return tr('Správně.');
  if (upcoming.show) return tr`Správně. Na krystalech je ${state.value}, kolo žádá ${upcoming.show}.`;
  return tr`Správně. Teď z ${state.value} na ${upcoming.target}.`;
}

/**
 * Hláška po chybném potvrzení (F2, II-11): kolik posunů dělení chce a kolik krystalů má teď miska
 * zbytku (při dělení 2ᵏ jich má mít k). Podíl neprozradí. Zkouška bez dělení řekne váhu a nápis kola.
 */
export function tideWrongWords(cfg: TideConfig, state: TideState): string {
  const task = cfg.tasks[state.step];
  if (!task) return tr('Ještě ne.');
  const d = divisorOf(task);
  if (!d) return tr`Ještě ne. Světlo váží ${state.value}, kolo žádá ${task.show ?? task.target}.`;
  const k = Math.log2(d);
  // Miska má nejvýš tolik krystalů, kolik má řada (páka jde tahat i po nule), stejně jako na desce.
  const n = Math.min(halvings(state.trail), cfg.bits);
  const crystals = (c: number) => `${c} ${plural(c, 'krystal', 'krystaly', 'krystalů')}`;
  const want = tr`Dělení ${taskStart(cfg, state.step)} : ${d} chce ${k} ${plural(k, 'posun', 'posuny', 'posunů')} vpravo, miska zbytku pak má ${crystals(k)}.`;
  const now = n ? tr`Teď má miska ${crystals(n)}.` : tr('Teď je miska prázdná.');
  return n > k ? tr`Posunů bylo víc, než je potřeba. ${want} ${now} Vrať tah tlačítkem Zpět.` : tr`Ještě ne. ${want} ${now}`;
}

/**
 * Netrefa tipu (II-13, D-II-29): co se po tipnutém počtu jedniček opravdu stalo. Řekne, kolik svítí
 * a jestli nádoba už přetekla, správný počet ale ne.
 */
export function tipMissWords(count: number, value: number, wraps: number): string {
  const head = tr`Po ${count} ${plural(count, 'jedničce', 'jedničkách', 'jedničkách')} svítí ${value}.`;
  if (!wraps) return tr`${head} Nádoba ještě nepřetekla.`;
  return tr`${head} Nádoba přetekla${wraps > 1 ? tr` ${wraps}krát` : ''} a už se zase plní.`;
}

/** Části, ve kterých Echo už řeklo repliku o +1 z jedničky (ctx.said se s každou částí založí znovu). */
const toldIncFromOne = new WeakSet<SaidFlags>();

/** Začátek hlášení čtečce po tahu pákou (co páka udělala). */
const LEVER_NAME: Record<TideOp, string> = {
  shl: tr('Posun vlevo'),
  shr: tr('Posun vpravo'),
  inc: tr('Přidána jedna'),
  dec: tr('Ubrána jedna'),
  not: tr('Všechna světla převrácena'),
};

/** Příliv: páky posunu, ±1 a převrácení. */
export function onTide(ctx: LevelCtx, ev: TideEvent, state: TideState): void {
  const level = ctx.level();
  if (level.kind !== 'tide') return;
  const cfg = level.config;
  const bits = ctx.bits();
  switch (ev.type) {
    case 'pull': {
      sound.playShift();
      sound.playChord(ev.to, bits, 0.06);
      const lost = ev.spill === 'left' || ev.spill === 'right';
      if (ev.spill) sound.playSpill();
      // Kamenná řada se posune a na okraji se zvíří prach.
      const reg = ctx.stage()?.querySelector('.register .crystals')?.getBoundingClientRect();
      if (reg && (ev.op === 'shl' || ev.op === 'shr' || lost)) {
        const leftEdge = ev.op === 'shl' || ev.spill === 'left';
        ctx.puff({ x: leftEdge ? reg.left + 10 : reg.right - 10, y: reg.bottom - 30 }, lost ? 18 : 8);
      }
      if (lost && !ctx.said.spill && level.echo.spill) {
        ctx.echo.say([level.echo.spill]);
        ctx.said.spill = true;
      }
      // Zdvojení: z jedničky dá +1 totéž co ×2 a zápisník by pak nekopíroval zápis cíle.
      if (ev.op === 'inc' && ev.from === 1 && !state.complete && level.echo.incFromOne && !toldIncFromOne.has(ctx.said)) {
        ctx.echo.say([level.echo.incFromOne]);
        toldIncFromOne.add(ctx.said);
      }
      ctx.announce(tr`${LEVER_NAME[ev.op]}. Světlo váží ${ev.to}.${lost ? tr(' Jedno světlo spadlo přes okraj.') : ''}`);
      break;
    }
    case 'pour':
      // Přidej (tip): jedničky začnou přitékat, čtečka uslyší kolik.
      sound.playShift();
      ctx.announce(`${plural(ev.count, 'Přitéká', 'Přitékají', 'Přitéká')} ${onesWords(ev.count)}.`);
      break;
    case 'drip': {
      sound.playSpark(true);
      if (!ev.spill) break;
      // Přetečení: světlo přepadne přes levý okraj a nádoba začne od nuly.
      sound.playSpill();
      const reg = ctx.stage()?.querySelector('.register .crystals')?.getBoundingClientRect();
      if (reg) ctx.puff({ x: reg.left + 10, y: reg.bottom - 30 }, 14);
      ctx.announce(tr('Nádoba přetekla.'));
      break;
    }
    case 'miss': {
      // Netrefa tipu: Echo porovná tip se skutečností, nádoba se pak vrátí na start (reset).
      ctx.failFx('.register');
      const why = tipMissWords(ev.count, ev.value, ev.wraps);
      ctx.echo.say([why]);
      ctx.announce(why);
      break;
    }
    case 'reset':
      if (cfg.tip) {
        sound.playGrind(0.6);
        ctx.announce(tr`Nádoba se vrátila na ${ev.to}. Zkus jiný počet.`);
        break;
      }
      ctx.failFx('.register');
      sound.playGrind(0.6);
      if (level.echo.reset) ctx.echo.say([level.echo.reset]);
      ctx.announce(tr`Tahy došly. Světlo se vrátilo na ${ev.to}.`);
      break;
    case 'wrong': {
      // Potvrdit mimo podíl (II-11): řada se otřese a Echo řekne, kolik posunů dělení chce.
      ctx.failFx('.register');
      const why = tideWrongWords(cfg, state);
      ctx.echo.say([why]);
      ctx.announce(tr`Výsledek nepřijat. ${why}`);
      break;
    }
    case 'step': {
      sound.playChord(ev.target, bits, 0.1);
      sound.playGrind(0.8);
      ctx.pulse();
      ctx.stepFx('.register');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      ctx.announce(tideStepAnnounce(cfg, state));
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
