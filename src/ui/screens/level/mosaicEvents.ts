/**
 * Obsluha událostí Mozaiky v komnatě (patro V): doteky bodů, výšky měření, police, krátký zápis, barvy
 * a předpovědi. Na každou událost zvuk, Echo, hlášení čtečce a efekt; texty v game/words/mosaicWords.ts.
 * Co má na desce vlastní popisek s hodnotou (posuvníky, kotouče, volby), to čtečka řekne sama.
 */
import { decoded, lettersOn, walkPath, type MosaicEvent, type MosaicState } from '../../../core/puzzles/mosaic';
import { cellColor, cellName, colorWords, decodeWrong, leafWords, mosaicWrong, shelfWords, spokenSay, walkWrong } from '../../../game/words/mosaicWords';
import { upFirst } from '../../../game/words/text';
import { toHex } from '../../../core/bits';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { tr } from '../../../i18n';

/** Mozaika: záznam barvy, obrazu a zvuku. */
export function onMosaic(ctx: LevelCtx, ev: MosaicEvent, state: MosaicState): void {
  const level = ctx.level();
  if (level.kind !== 'mosaic') return;
  const cfg = level.config;
  // Úloha, které se tah týkal: po posledním dotyku ukazuje stav už tu další (KS-14).
  const step = 'step' in ev ? ev.step : state.step;
  const task = cfg.tasks[Math.min(step, cfg.tasks.length - 1)];
  switch (ev.type) {
    case 'paint':
      if (task.mode !== 'draw') break;
      sound.playBit(ev.cell % task.width, ev.color > 0);
      ctx.announce(`${upFirst(cellName(task, ev.cell))}: ${cellColor(task, ev.color)}.`);
      break;
    case 'set':
    case 'choose':
    case 'color':
      sound.playTick();
      break;
    case 'slip':
      // Zbytečné doteky jen rozzáří Nápovědu (počítá je obrazovka komnaty).
      break;
    case 'pick': {
      if (task.mode !== 'choice' || ev.correct) break;
      ctx.failFx('.option.wrong', '.options');
      const why = task.options[ev.option].why;
      ctx.echo.say([why]);
      ctx.announce(tr`${task.options[ev.option].label}: ne. ${why}`);
      break;
    }
    case 'leaf': {
      if (task.mode !== 'decode') break;
      if (ev.correct) {
        sound.playTick();
        ctx.announce(tr`Písmeno ${task.codes[ev.leaf].char}. Zatím ${state.step > step ? task.text : decoded(task, state.trail)}.`);
        break;
      }
      ctx.failFx('.leaf.wrong', '.tree');
      const why = decodeWrong(task, state, ev.leaf);
      ctx.echo.say([why]);
      ctx.announce(why);
      break;
    }
    case 'lift':
      sound.playTick();
      if (task.mode === 'plant') ctx.announce(tr`Teď ${leafWords(task, state.trail, ev.leaf - 1)}.`);
      break;
    case 'go': {
      if (task.mode !== 'walk') break;
      const shelf = task.shelves[ev.shelf];
      if (ev.correct) {
        sound.playGrind(0.35);
        if (shelf) ctx.announce(`${tr`Police ${toHex(shelf.at, 2)}`}: ${shelfWords(shelf)}.`);
        break;
      }
      ctx.failFx('.shelf.wrong', '.shelves');
      const why = walkWrong(task, state, ev.shelf);
      ctx.echo.say([why]);
      ctx.announce(why);
      break;
    }
    case 'wrong': {
      ctx.failFx('.mosaic .bench');
      const why = mosaicWrong(task, state);
      ctx.echo.say([ctx.said.wrongCount++ === 0 && level.echo.wrong ? level.echo.wrong : why]);
      ctx.announce(tr`Záznam nepřijat. ${why}`);
      break;
    }
    case 'step': {
      const done = cfg.tasks[ev.index];
      // Změřený nebo zapsaný hlas Srdce rovnou přehraje, a když ho pozná, odpoví jedním úderem (HD-22).
      if (done.mode === 'levels') sound.playSamples(done.target, done.levels);
      else sound.playChord(0b1011, 4, 0.1);
      if (done.beat) sound.playBeat(sound.SAMPLES_SECONDS + 0.3);
      sound.playGrind(0.6);
      ctx.pulse();
      ctx.stepFx('.mosaic .bench');
      const line = level.echo.step?.[ev.index];
      if (line) ctx.echo.say([line]);
      const next = state.complete ? null : cfg.tasks[state.step];
      // Rozhodnutí, které napoprvé nevyšlo, přijde v bráně ještě jednou (DD-09).
      if (next?.extra && next.mode === 'choice') {
        ctx.echo.follow([tr('Ještě jednou, s jinými čísly.')]);
        if (line) ctx.readOn();
      }
      const result = done.mode === 'estimate' ? ` ${done.sum}` : done.mode === 'decode' ? tr` Zpráva je ${done.text}.` : done.mode === 'walk' ? tr` Slovo je ${lettersOn(done, walkPath(done))}.` : done.mode === 'mix' ? tr` Vznikla barva: ${colorWords(done.value)}.` : '';
      ctx.announce(next ? tr`Správně.${result} ${spokenSay(next)}` : tr`Správně.${result}`);
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
