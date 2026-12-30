/**
 * Rozhraní komnaty po recenzi celé hry (docs/RECENZE-CELA-HRA.md, verze 0.6 beta): Echo listuje úvodem samo
 * a nad hotovou úlohou mlčí (HD-05, HD-06), proužek a trám nic neutají (HD-01), kvíz a vysvětlení zůstanou
 * v obraze (HD-02), nápověda během pauzy nic nestojí (KS-06), podržené klávesy (KS-07), jméno pro učitele
 * (KS-08), okna nad sebou (KS-09), časovače po odchodu (KS-13), fokus v kvízu (KS-16), česká klávesnice
 * (KS-18), skloňování v Kodexu (KS-19) a kontrast tlumeného textu (KS-21). Dál fokus při přechodu mezi
 * částmi smíšené komnaty a dotykové plochy Desky zákona (lampy, runy) a tlačítek na trámu. Rozložení samo změřit nejde
 * (testy běží bez prohlížeče), hlídá se výpočet posunu a chování, na kterém stojí.
 */
import { render } from 'svelte/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import appCss from '../app.css?raw';
import echoBubbleSrc from '../ui/EchoBubble.svelte?raw';
import settingsSrc from '../ui/SettingsPanel.svelte?raw';
import completeSrc from '../ui/altar/LevelComplete.svelte?raw';
import focusSrc from '../ui/screens/level/keyboardFocus.ts?raw';
import keysSrc from '../ui/screens/level/keys.ts?raw';
import levelSrc from '../ui/screens/Level.svelte?raw';
import deskSrc from '../ui/gate/Desk.svelte?raw';
import gateSrc from '../ui/gate/Gate.svelte?raw';
import boardSrc from '../ui/machine/MachineBoard.svelte?raw';
import workshopSrc from '../ui/machine/Workshop.svelte?raw';
import stairsSrc from '../ui/screens/StairsScreen.svelte?raw';
import { ACTS, getLevel, instantiate, partsOf } from '../content/levels';
import type { CascadeLevel, InscriptionLevel, MachineLevel, MaskLevel, PuzzleLevel, SongLevel, TideLevel } from '../content/types';
import { firstWrong } from '../core/puzzles/cascade';
import { writeSlip } from '../core/puzzles/inscription';
import { bestTip } from '../core/puzzles/tide';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import { CascadeGame } from '../game/archetypes/cascadeGame.svelte.ts';
import { InscriptionGame } from '../game/archetypes/inscriptionGame.svelte.ts';
import { MachineGame } from '../game/archetypes/machineGame.svelte.ts';
import { MaskGame } from '../game/archetypes/maskGame.svelte.ts';
import { SongGame } from '../game/archetypes/songGame.svelte.ts';
import { TideGame } from '../game/archetypes/tideGame.svelte.ts';
import { Echo, EchoReader } from '../game/echo.svelte.ts';
import { ui } from '../game/nav.svelte.ts';
import { progress } from '../game/progress/progress.svelte.ts';
import { catchFocus, isTopModal, modal } from '../ui/actions';
import Quiz from '../ui/altar/Quiz.svelte';
import EchoBubble from '../ui/EchoBubble.svelte';
import KodexPanel from '../ui/KodexPanel.svelte';
import { scrollNeeded } from '../ui/reveal';
import { onCascade } from '../ui/screens/level/cascadeEvents';
import { freshFlags, sayComplete, tidyEcho, type LevelCtx } from '../ui/screens/level/context';
import { commonKey, digitKey, puzzleKey } from '../ui/screens/level/keys';

const parts = ACTS.flatMap((a) => a.levels.flatMap((l) => partsOf(instantiate(l)).map((p) => ({ id: l.id, p }))));
const partOf = <L extends PuzzleLevel>(id: string, fits: (p: PuzzleLevel) => boolean): L => parts.find((x) => x.id === id && fits(x.p))!.p as L;
const text = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
/** Klávesa bez DOM (keys.ts čte jen tahle pole). */
const press = (key: string, more: Partial<KeyboardEvent> = {}) =>
  ({ key, code: '', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, repeat: false, target: null, ...more }) as KeyboardEvent;

beforeEach(() => {
  vi.useFakeTimers();
  // keys.ts se ptá, jestli fokus stojí na tlačítku.
  vi.stubGlobal('HTMLButtonElement', class {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  ui.kodexOpen = false;
  progress.kodex = [];
});

describe('Echo listuje úvodem samo (HD-05)', () => {
  const INTRO = ['Světlo.', 'Jsem Echo. Hlas, který tu zůstal.', 'Dotkni se krystalu.'];

  it('další věta přijde, až jde předchozí přečíst, a po poslední se nic neděje', () => {
    const echo = new Echo();
    const heard: string[] = [];
    echo.onLine = (l) => heard.push(l);
    echo.say(INTRO);
    new EchoReader(echo, (l) => l.length).read();
    vi.advanceTimersByTime(2900);
    expect(echo.index).toBe(0);
    vi.advanceTimersByTime(200);
    expect(echo.index).toBe(1);
    vi.advanceTimersByTime(60_000);
    expect(echo.current).toBe(INTRO[2]);
    // Čtečka slyší každou větu právě jednou.
    expect(heard).toEqual(INTRO);
  });

  it('první tah a nová replika čtení zastaví, zbylé věty zůstanou na tlačítku dál', () => {
    const echo = new Echo();
    const reader = new EchoReader(echo, (l) => l.length);
    echo.say(INTRO);
    reader.read();
    reader.stop();
    vi.advanceTimersByTime(60_000);
    expect(echo.index).toBe(0);
    expect(echo.hasMore).toBe(true);
    reader.read();
    echo.say(['Ještě ne.', 'Zkus krystal vpravo.']);
    vi.advanceTimersByTime(60_000);
    expect(echo.current).toBe('Ještě ne.');
  });

  it('dveře čas na čtení přidají a pod Kodexem nebo Nastavením Echo počká', () => {
    const echo = new Echo();
    let covered = true;
    echo.say(INTRO);
    new EchoReader(echo, (l) => l.length, () => covered).read(-1300);
    vi.advanceTimersByTime(4000);
    expect(echo.index).toBe(0);
    vi.advanceTimersByTime(20_000);
    expect(echo.index).toBe(0);
    covered = false;
    vi.advanceTimersByTime(1000);
    expect(echo.index).toBe(1);
  });
});

describe('po splnění nesvítí stará chyba ani ukázka kroku (HD-06)', () => {
  it('ve všech komnatách: kde závěrečná replika je, zazní, jinak Echo zmlkne; replika kroku z téže chvíle zůstane', async () => {
    let silent = 0;
    for (const { id, p } of parts) {
      const echo = new Echo();
      const ctx = { level: () => p, echo, readOn: () => {}, said: freshFlags() } as unknown as LevelCtx;
      echo.say(['Kotouče ukazují moc.'], 'hint');
      await Promise.resolve();
      sayComplete(ctx);
      const last = p.quiz?.length ? p.echo.complete : undefined;
      expect(echo.current, id).toBe(last ?? null);
      expect(echo.tone, id).toBe('speak');
      if (!last) silent += 1;

      const step = new Echo();
      step.say(['Glyf sedí.']);
      sayComplete({ ...ctx, echo: step });
      expect(step.current, id).toBe('Glyf sedí.');
      await Promise.resolve();
    }
    expect(silent).toBeGreaterThan(0);
  });

  it('chyba ani nápověda z minulé úlohy nesvítí nad další, i když splněná úloha svou repliku nemá', async () => {
    // Součet beze slov po splnění: takových úloh uprostřed komnaty je ve hře asi třetina.
    const base = partOf<CascadeLevel>('II-3', (p) => p.kind === 'cascade');
    const p: CascadeLevel = { ...base, echo: { ...base.echo, step: {} } };
    const nothing = () => {};
    const play = (before: (g: CascadeGame, echo: Echo) => void): Promise<Echo> => {
      const echo = new Echo();
      const ctx = { level: () => p, bits: () => p.config.width, echo, announce: nothing, failFx: nothing, stepFx: nothing, pulse: nothing, wobble: nothing, words: String, said: freshFlags() } as unknown as LevelCtx;
      const g = new CascadeGame(p, (e) => {
        if (e.kind === 'hint') echo.say(['Nápověda.'], 'hint');
        if (e.kind !== 'cascade') return;
        onCascade(ctx, e.event, e.state);
        tidyEcho(echo, e.event.type);
      });
      echo.say(p.echo.intro);
      return Promise.resolve().then(async () => {
        before(g, echo);
        for (let k = 0; k < 40; k++) {
          const cell = firstWrong(g.level.config, g.state);
          if (!cell) break;
          g.toggle(cell);
        }
        await Promise.resolve();
        g.confirm();
        expect(g.step).toBe(1);
        return echo;
      });
    };
    const scolded = await play((g, echo) => {
      g.confirm();
      expect(echo.current).not.toBe(p.echo.intro[0]);
    });
    expect(scolded.current).toBeNull();
    const hinted = await play((g, echo) => {
      g.useHint();
      expect(echo.tone).toBe('hint');
    });
    expect(hinted.current).toBeNull();
    // Úvod o zákonu komnaty zůstane, dokud Echo neřekne něco nového.
    expect((await play(nothing)).current).toBe(p.echo.intro[0]);
    // Pojistka platí, jen když ji komnata po každém tahu opravdu volá.
    expect(levelSrc).toContain("if ('event' in e) tidyEcho(echo, e.event.type);");
  });
});

describe('úsporné Echo na trámu a v proužku (HD-01)', () => {
  const LONG = 'Ve sloupci vpravo se slila dvě světla. Do jednoho krystalu se nevejdou: kam přeteče dvojice? Podívej se na krystal přenosu nad dalším sloupcem.';
  const show = (place: 'bubble' | 'strip' | 'beam', lines = [LONG]) => {
    const echo = new Echo();
    echo.say(lines);
    return render(EchoBubble, { props: { echo, place } }).body;
  };

  it('čtečka i oko dostanou celou repliku v každé podobě, nevypsaný zbytek jen drží místo', () => {
    for (const place of ['bubble', 'strip', 'beam'] as const) {
      const html = show(place);
      expect(text(html), place).toContain(`Echo: ${LONG}`);
      // Vypisuje se od nuly: celý text už v bublině leží, takže řádky při psaní neskáčou.
      expect(/<span class="rest[^"]*">([^<]*)<\/span>/.exec(html)?.[1], place).toBe(LONG);
    }
  });

  it('další věta má tlačítko i v proužku; skrýt jde jen volná bublina, ta jediná něco zakrývá', () => {
    for (const place of ['bubble', 'strip', 'beam'] as const) {
      const html = show(place, ['Světlo.', 'Jsem Echo.']);
      expect(html, place).toContain('aria-label="Další replika"');
      expect(html.includes('aria-label="Skrýt Echo"'), place).toBe(place === 'bubble');
    }
  });

  it('tlačítko v proužku je pod prst a při každém popisku stejně široké', () => {
    const more = /\.strip \.more,\s*\.beam \.more \{([^}]*)\}/.exec(echoBubbleSrc)![1];
    expect(Number(/[^-]width: (\d+)px/.exec(more)![1])).toBeGreaterThanOrEqual(44);
    expect(Number(/min-height: (\d+)px/.exec(more)![1])).toBeGreaterThanOrEqual(44);
  });
});

describe('posun stránky ke kvízu (HD-02)', () => {
  const view = { top: 8, bottom: 700 };

  it('co je celé vidět, tím se nehýbe; co je pod trámem, vyjede právě nad něj', () => {
    expect(scrollNeeded([{ top: 200, bottom: 690 }], view)).toBe(0);
    expect(scrollNeeded([{ top: 620, bottom: 900 }], view)).toBe(200);
    expect(scrollNeeded([{ top: -50, bottom: 300 }], view)).toBe(-58);
  });

  it('když se celý kvíz nevejde, vybere se menší výřez, naposledy vysvětlení s tlačítkem', () => {
    const panel = { top: 100, bottom: 1000 };
    const feedback = { top: 820, bottom: 980 };
    expect(scrollNeeded([panel, feedback], view)).toBe(280);
    // Ani nejmenší výřez se nevejde: ukáže se jeho začátek.
    expect(scrollNeeded([panel], view)).toBe(92);
    expect(scrollNeeded([], view)).toBe(0);
  });

  it('Dílna na telefonu na šířku: deska vedle kvízu má pevný díl, šířka nezávisí na radě pod ní (jinak by obraz blikal)', () => {
    expect(workshopSrc).toContain("class:asked={game.phase === 'quiz'}");
    const phone = workshopSrc.slice(workshopSrc.indexOf('@media (max-height: 500px) and (orientation: landscape)'));
    expect(/\.bench\.asked \{\s*flex: 1 0 \d+%;/.test(phone)).toBe(true);
  });
});

describe('vysoká bublina Echa nezakryje tlačítko pod hádankou', () => {
  it('místo pro Echo se přeměří i po delší nápovědě, která scénu nezmenší', () => {
    // Scéna, která už nemá kam ustoupit, velikost nezmění: povyroste celá komnata (.level, rodič scény).
    expect(levelSrc).toContain('for (const el of [stageEl, stageEl?.parentElement]) if (el) ro.observe(el);');
    expect(levelSrc).toMatch(/<div class="level"[\s\S]*?\n  <div class="stage" bind:this=\{stageEl\}/);
    expect(/\n  \.level \{([^}]*)\}/.exec(levelSrc)![1]).toContain('min-height: 100dvh');
  });
});

describe('dotykové plochy: vzhled zůstává, plocha má 44 px', () => {
  /** Pravidla selektoru v kusu stylu. */
  const rule = (css: string, selector: string) => {
    const at = css.indexOf(`${selector} {`);
    expect(at, selector).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at));
  };
  const px = (css: string, name: string) => Number(new RegExp(`[\\s;{]${name}: (-?\\d+)px`).exec(css)![1]);

  it('lampa Desky zákona: na šířku sloupec, na výšku řádek s mezerou, takže se sousedé nepřekryjí', () => {
    const area = rule(deskSrc, 'button.cell::before');
    expect(px(area, 'width')).toBe(44);
    expect(area).toContain('height: calc(var(--row) + 2px);');
    expect(px(rule(deskSrc, '\n  .desk'), 'gap')).toBe(2);
    expect(rule(deskSrc, '\n  .drow')).toContain('grid-auto-columns: 44px;');
    expect(rule(deskSrc, '\n  .drow')).toContain('min-height: var(--row);');
    // Prstem má plochu celých 44 px, a to na každé výšce okna (silnější selektor než úsporné řádky).
    const touch = deskSrc.slice(deskSrc.indexOf('@media (pointer: coarse) {'));
    expect(px(rule(touch, '.fill .desk'), '--row') + 2).toBe(44);
    expect(deskSrc).toContain('<div class="side" class:fill>');
    // Lampa sama se nezvětšila.
    expect(px(rule(deskSrc, '\n  .cell'), 'width')).toBe(30);
  });

  it('runy celé Zahrady (víc než pět): prstem 44 px na výšku, plochy sousedních řad na sebe jen navazují', () => {
    const touch = deskSrc.slice(deskSrc.indexOf('@media (pointer: coarse) {'));
    const seen = px(rule(touch, '.many .choice'), 'min-height');
    const up = -Number(/inset: (-\d+)px/.exec(rule(touch, '.many .choice::before'))![1]);
    // inset se počítá od vnitřku rámečku (1 px).
    expect(seen - 2 + 2 * up).toBe(44);
    expect(2 * (up - 1)).toBeLessThanOrEqual(px(rule(touch, '.choices.many'), 'row-gap'));
  });

  it('Deska zákona na telefonu na šířku: vysvětlivka jde pod Potvrdit, ať tlačítko nezmizí pod trámem', () => {
    const phone = deskSrc.slice(deskSrc.indexOf('/* Telefon na šířku: panel vedle desky'));
    expect(rule(phone, '.fill .desk-note')).toContain('order: 1;');
    expect(px(rule(phone, '.fill .btn'), 'min-height')).toBe(44);
  });

  it('trám telefonu na výšku: samotné ikony Zpět a Začít znovu mají na šířku 44 px', () => {
    const phone = levelSrc.slice(levelSrc.lastIndexOf('@media (max-width: 560px)'));
    expect(px(rule(phone, '.actionbar .btn'), 'min-width')).toBe(44);
  });

  it('tlačítka na trámu telefonu na šířku: plocha přesáhne jen do okrajů trámu nad a pod nimi', () => {
    const phone = levelSrc.slice(levelSrc.indexOf('/* Telefon na šířku: tenká hlavička i trám'));
    const seen = px(rule(phone, '.actionbar .btn'), 'min-height');
    const [, up, side] = /inset: -(\d+)px -(\d+)px;/.exec(rule(phone, '.actionbar .btn::before'))!.map(Number);
    // inset se počítá od vnitřku rámečku (1 px).
    expect(seen - 2 + 2 * up).toBe(44);
    expect(side).toBe(1);
    expect(up - 1).toBeLessThanOrEqual(px(rule(phone, '.actionbar'), 'padding-top'));
    expect(rule(phone, '.actionbar .btn')).toContain('position: relative;');
  });
});

describe('fokus při přechodu mezi částmi smíšené komnaty', () => {
  const setup = () => {
    const doc = { body: {}, activeElement: null as unknown };
    vi.stubGlobal('document', doc);
    const focus = vi.fn();
    return { doc, focus, part: { focus } as unknown as HTMLElement };
  };

  it('fokus spadlý na stránku dostane nová část a stránka se neposune; kdo fokus má, tomu zůstane', () => {
    const { doc, focus, part } = setup();
    doc.activeElement = doc.body;
    catchFocus(part);
    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    doc.activeElement = null;
    catchFocus(part);
    expect(focus).toHaveBeenCalledTimes(2);
    // Kvíz, tlačítko na trámu nebo otevřený Kodex.
    doc.activeElement = {};
    catchFocus(part);
    expect(focus).toHaveBeenCalledTimes(2);
    doc.activeElement = doc.body;
    expect(() => catchFocus(undefined)).not.toThrow();
  });

  it('komnata ho dá jménu části hned nad deskou: není to pole ani tlačítko a zadání zazní jen z hlášení', () => {
    expect(levelSrc).toContain("tick().then(() => catchFocus(trialsEl?.querySelector<HTMLElement>('.now')));");
    // Jen přechod po splněné části: při listování ve volné hře zůstane fokus na šipce (test níž).
    expect(levelSrc.match(/^ +focusPart\(\);$/gm)).toHaveLength(1);
    const trials = /<ol class="trials"[\s\S]*?<\/ol>/.exec(levelSrc)![0];
    expect(trials).toContain('bind:this={trialsEl}');
    expect(trials).toMatch(/<li [^>]*class:now=\{k === partIndex\} tabindex="-1">/);
    expect(trials).toContain('{k + 1}. {p.title}');
    expect(trials).not.toContain('task');
    // Mezi přehledem částí a deskou nic zaměřitelného není: Tab pokračuje prvním prvkem desky.
    const between = levelSrc.slice(levelSrc.indexOf('</ol>'), levelSrc.indexOf('<div class="stage"'));
    expect(between).not.toMatch(/<(button|a|input)\b|tabindex/);
  });
});

describe('listování volnou hrou klávesnicí', () => {
  it('fokus zůstane na použitém tlačítku i přes hranici části, na kraji ho převezme kosočtverec úlohy', () => {
    // Fokus spadlý na stránku by další Enter otevřel výsledek a ten po něm odvedl hráče z komnaty.
    const show = /function showTask\([\s\S]*?\n {2}\}/.exec(levelSrc)![0];
    expect(show).toContain("keepBrowsing(document.activeElement?.closest('.browse button')?.getAttribute('aria-label'));");
    const keep = /function keepBrowsing\([\s\S]*?\n {2}\}/.exec(levelSrc)![0];
    expect(keep).toContain("'.browse button:not(:disabled)'");
    expect(keep).toContain("b.hasAttribute('aria-current')");
  });
});

describe('kvíz po otočení telefonu a ukázka kroku', () => {
  const boards = import.meta.glob('../ui/{altar,cascade,gate,healer,inscription,machine,mask,mosaic,song,table,tide}/**/*.svelte', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

  it('třídu quiz má v komnatě jen kvíz: podle ní ho showStage po otočení telefonu hledá', () => {
    expect(levelSrc).toContain("stageEl?.querySelector<HTMLElement>('.quiz')");
    const named = Object.entries(boards).filter(([, src]) => /class:quiz\b|class="[^"]*\bquiz\b[^"]*"/.test(src.split('<style')[0])).map(([path]) => path);
    expect(named).toEqual(['../ui/altar/Quiz.svelte']);
  });

  it('Brána i Dílna posunou desku i k točitému kameni, kterého se hráč dotkl naposledy', () => {
    for (const path of ['../ui/gate/Gate.svelte', '../ui/machine/Workshop.svelte']) expect(boards[path], path).toContain('`zdroj ${hl.socket}`');
  });
});

describe('Enter po kliknutí myší: tlačítko, nebo hádanka', () => {
  const boards = import.meta.glob('../ui/{cascade,gate,healer,machine,mosaic,song,tide}/**/*.svelte', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  /** Prvky odpovědi: po kliknutí na ně potvrdí Enter desku. */
  const ANSWER = ['spark', 'input', 'socket', 'stone-rune', 'cell', 'choice', 'octave', 'option', 'opt', 'face', 'leaf', 'shelf', 'line', 'card', 'lever'];
  const aside = /const ASIDE = '([^']+)'/.exec(focusSrc)![1].split(', ').map((c) => c.slice(1));

  it('keys.ts se na :focus-visible až při stisku neptá, to by po kliknutí platilo taky', () => {
    expect(keysSrc).not.toContain(':focus-visible');
    expect(keysSrc.match(/ownsEnter\(/g)!.length).toBeGreaterThanOrEqual(7);
  });

  it('každé tlačítko na desce je prvek odpovědi, vedlejší (ASIDE), nebo hlavní', () => {
    const unknown: string[] = [];
    let seen = 0;
    for (const [path, src] of Object.entries(boards)) {
      // Epilog leží nad komnatou a klávesy hádanky v něm mlčí.
      if (path.endsWith('Epilogue.svelte')) continue;
      for (const [, attrs] of src.split('<style')[0].matchAll(/<button\b([\s\S]*?)onclick=/g)) {
        seen++;
        const names = (/class="([^"]*)"/.exec(attrs)?.[1] ?? '').split(/[\s{}]+/);
        const kinds = [ANSWER, aside, ['btn-primary', 'btn-lg']].map((list) => names.some((n) => list.includes(n)));
        // Krokovač výšky (Stepper) má druhou šipku bez třídy a mimo Tab.
        if (!kinds.some(Boolean) && !attrs.includes('tabindex="-1"')) unknown.push(`${path}: ${names.join(' ')}`);
        if (kinds[0] && kinds[1]) unknown.push(`${path}: ${names.join(' ')} je obojí`);
      }
    }
    expect(seen).toBeGreaterThan(25);
    expect(unknown).toEqual([]);
  });
});

describe('výsledek otevřený znovu dřív, než zmizel', () => {
  it('vítězná deska i epilog si fokus vezmou zpátky a po zavření ho komnata vrátí tam, odkud se otevřely', () => {
    expect(completeSrc).toContain('onintrostart={back} onoutrostart={() => (leaving = true)}');
    expect(levelSrc).toMatch(/resultFrom = document\.activeElement;\s*showComplete = true;/);
    expect(levelSrc).toMatch(/const from = returned && resultFrom instanceof HTMLElement[^;]*: titleEl;\s*from\?\.focus\(/);
  });
});

describe('nápověda během pauzy nic nezapočítá (KS-06)', () => {
  it('Finále: během znějící písně se stupeň ani ukázka kroku nezapočítá, po dozvuku nápověda zase funguje', () => {
    let heard = 0;
    for (const { id, p } of parts) {
      if (p.kind !== 'song') continue;
      p.config.tasks.forEach((_, k) => {
        const events: GameEvent[] = [];
        const g = new SongGame({ ...p, config: { ...p.config, tasks: p.config.tasks.slice(k) } }, (e) => events.push(e));
        g.useHint();
        g.useHint();
        const before = g.hintsUsed;
        g.sing();
        // Jen úlohy, kde píseň opravdu zní od začátku (oprava písně, smyčka).
        if (!g.playback) return;
        heard += 1;
        g.useHint();
        expect(g, `${id} úloha ${k + 1}`).toMatchObject({ hintLevel: 2, hintsUsed: before, stepHints: 0 });
        expect(events.filter((e) => e.kind === 'hint')).toHaveLength(before);
        vi.advanceTimersByTime(10_000);
        expect(g.holding).toBe(false);
      });
    }
    expect(heard).toBeGreaterThan(0);
  });

  it('II-13: během přitékání a po netrefě nápověda počká', () => {
    const g = new TideGame(partOf<TideLevel>('II-13', (p) => p.kind === 'tide' && !!p.config.tip), () => {});
    g.setTip((bestTip(g.level.config, g.state) ?? 2) + 1);
    g.pour();
    g.useHint();
    expect(g.hintsUsed).toBe(0);
    vi.advanceTimersByTime(10_000);
    g.useHint();
    expect(g).toMatchObject({ hintsUsed: 1, hintLevel: 1 });
  });

  it('pauza se splněnou úlohou: nápověda patří až další úloze', () => {
    const g = new MaskGame(partOf<MaskLevel>('III-12', (p) => p.kind === 'mask'), () => {});
    for (let k = 0; k < 50 && !g.holding; k++) {
      while (g.hintLevel < 3) g.useHint();
      g.toggle(g.hintTarget!);
    }
    expect(g.holding).toBe(true);
    const used = g.hintsUsed;
    g.useHint();
    expect(g.hintsUsed).toBe(used);
  });
});

describe('podržená klávesa (KS-07)', () => {
  it('H a Ctrl+Z: podržené H neplatí, nový stisk ano', () => {
    expect(commonKey(press('h'))).toBe('hint');
    expect(commonKey(press('H'))).toBe('hint');
    expect(commonKey(press('h', { repeat: true }))).toBeNull();
    expect(commonKey(press('h', { ctrlKey: true }))).toBeNull();
    expect(commonKey(press('z', { ctrlKey: true }))).toBe('undo');
    expect(commonKey(press('z'))).toBeNull();
  });

  it('podržený Enter neprojde ani k tlačítku pod fokusem (nápověda, odpověď v kvízu)', () => {
    expect(levelSrc).toContain("if (ev.repeat && ev.key === 'Enter') return ev.preventDefault();");
  });

  it('páka Přílivu a tep Srdce: jeden stisk je jeden počítaný tah', () => {
    const tide = new TideGame(partOf<TideLevel>('II-7', (p) => p.kind === 'tide'), () => {});
    expect(puzzleKey(tide, press('ArrowLeft'))).toBe(true);
    const moves = tide.moves;
    // Klávesu hra dál bere za svou (stránka se neposune), jen netáhne.
    expect(puzzleKey(tide, press('ArrowLeft', { repeat: true }))).toBe(true);
    expect(tide.moves).toBe(moves);

    const beats = parts.map(({ p }) => p).filter((p): p is MachineLevel => p.kind === 'machine').map((p) => new MachineGame(p, () => {})).find((g) => g.canBeat)!;
    const pulse = vi.spyOn(beats, 'pulse');
    puzzleKey(beats, press('t', { repeat: true }));
    expect(pulse).not.toHaveBeenCalled();
    puzzleKey(beats, press('t'));
    expect(pulse).toHaveBeenCalledTimes(1);
  });
});

describe('číslice z horní řady české klávesnice (KS-18)', () => {
  const TOP = [...'+ěščřžýáíé'];

  it('bez Shiftu rozhodne klávesa, se Shiftem jen skutečně napsaná číslice', () => {
    TOP.forEach((key, k) => expect(digitKey(press(key, { code: `Digit${(k + 1) % 10}` })), key).toBe((k + 1) % 10));
    expect(digitKey(press('7', { code: 'Digit7', shiftKey: true }))).toBe(7);
    // Anglická klávesnice: Shift+1 je vykřičník, ne jednička.
    expect(digitKey(press('!', { code: 'Digit1', shiftKey: true }))).toBeNull();
    expect(digitKey(press('+', { code: 'NumpadAdd' }))).toBeNull();
    expect(digitKey(press('a', { code: 'KeyA' }))).toBeNull();
  });

  it('nastaví kotouče Nápisu, tip Přílivu i tip Srdce; páka + v Přílivu zůstane pákou', () => {
    const dial = new InscriptionGame(partOf<InscriptionLevel>('I-6', (p) => p.kind === 'inscription'), () => {});
    puzzleKey(dial, press('+', { code: 'Digit1' }));
    puzzleKey(dial, press('ě', { code: 'Digit2' }));
    expect(dial.state.dial).toBe(12);

    const jar = new TideGame(partOf<TideLevel>('II-13', (p) => p.kind === 'tide' && !!p.config.tip), () => {});
    puzzleKey(jar, press('š', { code: 'Digit3' }));
    expect(jar.tip).toBe(3);

    const heart = new SongGame(getLevel('F-1') as SongLevel, () => {});
    expect(heart.view.task.mode).toBe('tip');
    puzzleKey(heart, press('+', { code: 'Digit1' }));
    puzzleKey(heart, press('č', { code: 'Digit4' }));
    expect(heart.state.tip).toBe(14);

    const levers = parts.map(({ p }) => p).find((p): p is TideLevel => p.kind === 'tide' && !p.config.tip && p.config.ops.includes('inc'))!;
    const g = new TideGame(levers, () => {});
    puzzleKey(g, press('+', { code: 'Digit1' }));
    expect(g.lastPull?.op).toBe('inc');
  });
});

describe('po odchodu z komnaty nic nedoběhne (KS-13)', () => {
  it('III-13: další písmeno zprávy se po odchodu samo nevyřeší', () => {
    const events: GameEvent[] = [];
    const g = new MaskGame(partOf<MaskLevel>('III-13', (p) => p.kind === 'mask'), (e) => events.push(e));
    for (let k = 0; k < 50 && !g.holding; k++) {
      while (g.hintLevel < 3) g.useHint();
      g.toggle(g.hintTarget!);
    }
    expect(g.holding).toBe(true);
    const count = events.length;
    g.dispose();
    vi.advanceTimersByTime(30_000);
    expect(events).toHaveLength(count);
  });

  it('Nápis: hláška o typické chybě po odchodu nepřijde', () => {
    const slips = (leave: boolean) => {
      const events: GameEvent[] = [];
      const p = partOf<InscriptionLevel>('I-7', (x) => x.kind === 'inscription');
      const target = 5;
      const config = { ...p.config, tasks: [{ dir: 'write' as const, value: target }] };
      const g = new InscriptionGame({ ...p, config }, (e) => events.push(e));
      // Rozsvítí se zápis, který hra zná jako typickou chybu (zrcadlo, krystal vedle).
      const mask = Array.from({ length: 1 << config.bits }, (_, m) => m).find((m) => writeSlip(config, m, target))!;
      for (let bit = 0; bit < config.bits; bit++) if ((mask >> bit) & 1) g.toggle(bit);
      if (leave) g.dispose();
      vi.advanceTimersByTime(30_000);
      return events.filter((e) => e.kind === 'inscription' && e.event.type === 'slip').length;
    };
    expect(slips(false)).toBeGreaterThan(0);
    expect(slips(true)).toBe(0);
  });

  it('II-13: přitékání se po odchodu zastaví, nepřijde kapka ani netrefa', () => {
    const events: GameEvent[] = [];
    const g = new TideGame(partOf<TideLevel>('II-13', (p) => p.kind === 'tide' && !!p.config.tip), (e) => events.push(e));
    g.setTip((bestTip(g.level.config, g.state) ?? 2) + 1);
    g.pour();
    vi.advanceTimersByTime(300);
    const count = events.length;
    g.dispose();
    vi.advanceTimersByTime(30_000);
    expect(events).toHaveLength(count);
    expect(g.holding).toBe(false);
  });

  it('dohraná část jde po odložení dál prohlížet, i když odložení přišlo uprostřed pauzy', () => {
    const g = new TideGame(partOf<TideLevel>('II-7', (p) => p.kind === 'tide'), () => {});
    // Přeskočené části zůstane kvíz (HD-04), volná hra přijde až po něm.
    g.skip();
    while (g.phase === 'quiz') {
      g.answer(g.question!.correct);
      g.continueQuiz();
    }
    g.holding = true;
    g.dispose();
    expect(g.free).toBe(true);
  });
});

describe('kvíz: fokus po chybě zůstane na odpovědi (KS-16)', () => {
  const game = () => {
    const p = parts.find(({ p: x }) => x.kind === 'altar' && !!x.quiz?.length)!.p;
    const g = new AltarGame(p as ConstructorParameters<typeof AltarGame>[0], () => {});
    g.phase = 'quiz';
    return g;
  };
  /** Dlaždice odpovědí v pořadí: [aria-disabled, disabled]. */
  const tiles = (g: AltarGame) =>
    [...render(Quiz, { props: { game: g } }).body.matchAll(/<button([^>]*class="opt[^>]*)>/g)].map((m) => [/aria-disabled="true"/.test(m[1]), /\sdisabled/.test(m[1])]);

  it('zkoušená dlaždice je jen aria-disabled, takže o fokus nepřijde, a další dotek nic nezkazí', () => {
    const g = game();
    expect(tiles(g).every(([aria, off]) => !aria && !off)).toBe(true);
    const bad = g.question!.options.findIndex((_, k) => k !== g.question!.correct);
    g.answer(bad);
    expect(tiles(g).map(([aria]) => aria)).toEqual(g.question!.options.map((_, k) => k === bad));
    expect(tiles(g).some(([, off]) => off)).toBe(false);
    g.answer(bad);
    expect(g.quizMistakes).toBe(1);
  });

  it('Strážce schodů má totéž', () => {
    expect(stairsSrc).toContain("aria-disabled={answered || wrong.includes(k) ? 'true' : undefined}");
    expect(stairsSrc).not.toMatch(/\sdisabled=/);
  });
});

describe('okna nad sebou (KS-09)', () => {
  /** Nejmenší náhrada prvku stránky: strom, fokus a výčet zaměřitelných prvků. */
  class FakeEl {
    isConnected = true;
    offsetParent = {};
    children: FakeEl[] = [];
    parentElement: FakeEl | null = null;
    constructor(...children: FakeEl[]) {
      this.children = children;
      for (const c of children) c.parentElement = this;
    }
    contains(x: unknown): boolean {
      return x === this || this.children.some((c) => c.contains(x));
    }
    querySelectorAll() {
      return this.children;
    }
    focus() {
      doc.activeElement = this;
    }
  }
  const doc = { body: null as unknown, activeElement: null as unknown, keys: new Set<(e: KeyboardEvent) => void>(), addEventListener: (_: string, f: (e: KeyboardEvent) => void) => void doc.keys.add(f), removeEventListener: (_: string, f: (e: KeyboardEvent) => void) => void doc.keys.delete(f) };
  const tab = (shiftKey = false) => {
    const e = press('Tab', { shiftKey, preventDefault: () => {} });
    for (const f of [...doc.keys]) f(e);
  };
  const open = (n: number) => {
    const buttons = Array.from({ length: n }, () => new FakeEl());
    const box = new FakeEl(...buttons);
    const layer = new FakeEl(new FakeEl(), box);
    return { box, buttons, backdrop: layer.children[0], close: modal(box as unknown as HTMLElement).destroy };
  };

  it('Tab zůstane v horním okně a po zavření se fokus vrátí o okno níž, nakonec na stránku', () => {
    vi.stubGlobal('HTMLElement', FakeEl);
    vi.stubGlobal('Node', FakeEl);
    vi.stubGlobal('document', doc);
    const page = new FakeEl();
    doc.body = new FakeEl();
    page.focus();

    const board = open(2);
    board.buttons[1].focus();
    tab();
    expect(doc.activeElement).toBe(board.buttons[0]);
    tab(true);
    expect(doc.activeElement).toBe(board.buttons[1]);

    // Kodex otevřený z vítězné desky: Tab patří jemu, deska pod ním si fokus nepřetáhne.
    const kodex = open(3);
    expect(isTopModal(kodex.box as unknown as HTMLElement)).toBe(true);
    expect(isTopModal(board.box as unknown as HTMLElement)).toBe(false);
    kodex.buttons[2].focus();
    tab();
    expect(doc.activeElement).toBe(kodex.buttons[0]);

    // Zavření kliknutím vedle: fokus stál na pozadí, které zmizí s oknem.
    kodex.backdrop.focus();
    kodex.close();
    expect(doc.activeElement).toBe(board.buttons[1]);
    expect(isTopModal(board.box as unknown as HTMLElement)).toBe(true);
    board.close();
    expect(doc.activeElement).toBe(page);
    expect(doc.keys.size).toBe(0);
  });

  it('fokus, který si mezitím vzala nová obrazovka, okno nesebere', () => {
    vi.stubGlobal('HTMLElement', FakeEl);
    vi.stubGlobal('Node', FakeEl);
    vi.stubGlobal('document', doc);
    doc.body = new FakeEl();
    new FakeEl().focus();
    const board = open(1);
    const title = new FakeEl();
    title.focus();
    board.close();
    expect(doc.activeElement).toBe(title);
  });
});

describe('Nastavení a Kodex', () => {
  it('jméno pro učitele se ukládá při psaní, takže ho Escape nezahodí (KS-08)', () => {
    const input = /<input\s+id="player-name"[\s\S]*?\/>/.exec(settingsSrc)![0];
    expect(input).toContain('oninput={(e) => setName(e.currentTarget.value)}');
    expect(input).not.toContain('onchange');
    // Uložené jméno je oříznuté. Pole navázané na něj by při opravě sebralo mezeru („Jan N“ → „JanK“).
    expect(input).toContain('bind:value={nameDraft}');
    expect(input).not.toContain('value={progress.name}');
  });

  it('počet nepřeložených stránek se skloňuje (KS-19)', () => {
    ui.kodexOpen = true;
    const out = text(render(KodexPanel, { props: {} }).body);
    const counts = [...out.matchAll(/(\d+) (nepřeložen\S+ strán\S+)/g)].map((m) => [Number(m[1]), m[2]] as const);
    expect(counts).toHaveLength(ACTS.length);
    for (const [n, words] of counts) expect(words, String(n)).toBe(n === 1 ? 'nepřeložená stránka.' : n < 5 ? 'nepřeložené stránky.' : 'nepřeložených stránek.');
    expect(counts.some(([n]) => n < 5)).toBe(true);
  });
});

describe('kontrast tlumeného textu (KS-21)', () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const token = (name: string) => new RegExp(`--${name}: (#[0-9a-f]{6});`).exec(appCss)![1];
  const muted = token('text-muted');

  /**
   * Barvy pod písmem změřené v prohlížeči (1366 × 768, všech 84 komnat, 1 308 textů, 29. 12. 2026), i se
   * strukturou kamene: nejsvětlejší deska, dřevěný trám a okno Nastavení.
   */
  it.each([
    ['kamenná deska', '#64594a'],
    ['dřevěný trám', '#674122'],
    ['okno Nastavení', '#544839'],
  ])('%s: aspoň 4,5 : 1', (_, ground) => {
    expect(contrast(muted, ground)).toBeGreaterThanOrEqual(4.5);
  });

  it('vytesané popisky na desce a zhasnuté znaky v tmavém výklenku: aspoň 4,5 : 1', () => {
    // Podklad změřený stejně: štítek stěny a počítadla, výklenek s „?“ a lampa s nulou.
    expect(contrast(token('stone-200'), '#625343')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('stone-400'), '#352c23')).toBeGreaterThanOrEqual(4.5);
  });

  it('nuly v tabulkách mají tlumený text, ne barvu kamene, a váhy u vstupů Dílny nejsou průhledné', () => {
    for (const src of [deskSrc, gateSrc, workshopSrc]) expect(/\n  \.bit \{([^}]*)\}/.exec(src)![1]).toContain('color: var(--text-muted)');
    for (const rule of [/\.name sub \{([^}]*)\}/, /\.under\.weight \{([^}]*)\}/]) expect(rule.exec(boardSrc)![1]).not.toContain('opacity');
  });
});
