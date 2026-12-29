/**
 * Obsluha událostí Zpěvu v komnatě (Finále): údery, rozkazy, skládání písně a její zpěv. Na každou událost
 * zvuk, Echo, hlášení čtečce a efekt; texty v game/words/songWords.ts. Tóny znějící písně čtečka po jednom
 * nečte (part), celou melodii řekne až výsledek.
 */
import { run, shownTask, songOn, type SongEvent, type SongState } from '../../../core/puzzles/song';
import { commandName, heartWords, songOffer, songResult, songWrong, sum, tuneWords } from '../../../game/words/songWords';
import * as sound from '../../../audio/sound';
import { sayComplete, type LevelCtx } from './context';
import { tr } from '../../../i18n';

/** Zpěv: píseň jako program. */
export function onSong(ctx: LevelCtx, ev: SongEvent, state: SongState): void {
  const level = ctx.level();
  if (level.kind !== 'song') return;
  const cfg = level.config;
  const task = shownTask(cfg, state);
  /** Jméno rozkazu, jen pokud ho hráč už má v knize. */
  const name = (code: number) => commandName(code, task.book ?? cfg.book);
  switch (ev.type) {
    case 'beat':
      if (ev.rings) sound.playHeart(ev.heart);
      else sound.playTick();
      if (!ev.part) ctx.announce(ev.rings ? `${commandName(ev.code)}. ${heartWords(ev.heart)}` : `${commandName(ev.code)}.`);
      break;
    case 'toggle':
      sound.playBit(ev.bit, ev.on);
      ctx.announce(tr`Oktáva je teď ${name(state.lines[state.at] ?? 0)}.`);
      break;
    case 'set':
      sound.playTick();
      break;
    case 'line':
      sound.playTick();
      ctx.announce(tr`Píšeš řádek ${ev.line + 1}: ${name(state.lines[ev.line])}.`);
      break;
    case 'card':
      sound.playStone();
      if (task.mode === 'order') ctx.announce(tr`Řádek ${ev.slot + 1}: ${commandName(task.cards[ev.card])}.`);
      break;
    case 'back':
      sound.playStone();
      if (task.mode === 'order') ctx.announce(tr`${commandName(task.cards[ev.card])} je zpátky mezi kartami.`);
      break;
    case 'lines':
      sound.playStone();
      ctx.announce(tr`Řádků je teď ${ev.count}.`);
      break;
    case 'slip':
      // Zbytečné údery jen rozzáří Nápovědu (počítá je obrazovka komnaty).
      break;
    case 'heard': {
      const lines = songOn(task, state);
      if (!lines) break;
      const r = run(lines);
      if (r.end === 'loop') ctx.announce(tr`Zní ${tuneWords(r)}.`);
      else {
        // Řádek, na kterém Srdce přestalo, deska zvýrazní (a ve F-3 z něj spadne prach): totéž slyší čtečka.
        const at = r.stop === null || lines[r.stop] === undefined ? '' : ` ${tr`Přestalo na řádku ${r.stop + 1}: ${name(lines[r.stop])}.`}`;
        ctx.announce(tr`Zní ${tuneWords(r)}. Srdce utichlo.` + at);
      }
      break;
    }
    case 'found': {
      sound.playChime();
      ctx.pulse();
      ctx.stepFx('.song .bench');
      if (task.mode !== 'write' || ev.count >= task.need) break;
      const line = level.echo.found?.[ev.count];
      if (line) ctx.echo.say([line]);
      ctx.announce(tr`${commandName(ev.code)}: ${sum(ev.code, task.start)}. Nalezeno ${ev.count} z ${task.need}.`);
      break;
    }
    case 'repeat': {
      sound.playSoft();
      const text = tr('Rozkaz s tímhle levým glyfem už máš. Zkus jiný stroj.');
      ctx.echo.say([text]);
      ctx.announce(text);
      break;
    }
    case 'pick': {
      if (task.mode !== 'why' || ev.correct) break;
      ctx.failFx('.option.wrong', '.options');
      const { label, why } = task.options[ev.option];
      ctx.echo.say([why]);
      ctx.announce(tr`${label} Ne. ${why}`);
      break;
    }
    case 'wrong': {
      ctx.failFx('.song .bench');
      const why = songWrong(task, state);
      ctx.echo.say([why]);
      ctx.announce(tr`Srdce nepřijalo. ${why}`);
      break;
    }
    case 'offer': {
      // Delší píseň platí, ale není konec: deska nabídne dvě tlačítka a Echo naznačí, že jde kratší.
      sound.playChime();
      ctx.pulse();
      ctx.stepFx('.song .bench');
      const text = songOffer(ev.count);
      ctx.echo.say([text]);
      ctx.announce(tr`${text} Vyber si: Zkusit kratší, nebo Nechat takhle.`);
      break;
    }
    case 'shorter':
      sound.playTick();
      ctx.announce(tr('Píseň zůstala na desce. Uber řádek nebo přepiš rozkaz.'));
      break;
    case 'step': {
      const done = cfg.tasks[ev.index];
      sound.playGrind(0.6);
      ctx.pulse();
      ctx.stepFx('.song .bench');
      // Věta k rozkazu (losované pořadí) a za ní věta k pořadí úlohy, na kterou Echo přejde samo.
      const lines = [done.after, level.echo.step?.[ev.index]].flatMap((t) => t ?? []);
      ctx.echo.say(lines);
      if (lines.length > 1) ctx.readOn();
      const next = state.complete ? null : cfg.tasks[state.step];
      ctx.announce([tr('Správně.'), songResult(done, ev.lines), next?.say ?? ''].filter(Boolean).join(' '));
      break;
    }
    case 'complete':
      sayComplete(ctx);
      break;
  }
}
